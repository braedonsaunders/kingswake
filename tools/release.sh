#!/bin/zsh
# Tests one commit, then releases it to the Mac and to the cluster.
#
#   zsh tools/release.sh <commit>          test, push to main, go live here
#   zsh tools/release.sh <commit> check    test only
#   zsh tools/release.sh <commit> quick    build it, try it once on a copy of the save, and go live here
#   zsh tools/release.sh <commit> live     put the build already tested live here
#
# The Mac is where new things are tried, so quick is enough there. Only a commit
# that passed the whole check goes to the cluster.
#
# The save is copied before the Mac's server is stopped, and the server is only
# stopped once nobody is playing. The cluster waits for the same thing itself.
# The live server runs in a bb terminal of the thread that calls this.
set -u
home=$HOME/Documents/Kingswake live=$HOME/Documents/Kingswake-live port=4179
work=${KINGSWAKE_WORK:-$HOME/.scratch/kingswake-release} tree=$work/tree log=$work/log
stop(){ print -r -- "NOT RELEASED: $1"; exit 1 }
header(){ curl -sI -m 5 localhost:$port/health | tr -d '\r' | awk -v k="$1:" 'tolower($1)==k{print $2}' }
sha=$(git -C $home rev-parse --verify "${1:?which commit}^{commit}") || exit 1
mode=${2:-all} dir=$work/$sha

check(){
 mkdir -p $log $dir; rm -f $log/*(N)
 [[ -d $tree ]] || git -C $home worktree add -q --detach $tree $sha || stop worktree
 git -C $tree checkout -q --detach $sha || stop checkout
 [[ -z $(git -C $tree status --porcelain --untracked-files=no) ]] || stop 'the release tree has changes in it'
 ln -sfn $home/node_modules $tree/node_modules; rm -f $dir/tested
 print "testing $(git -C $tree log -1 --format='%h %s')"
 cd $tree
 local s n f
 # The six-player load test measures the clock, so it runs once the rest is done.
 local -a tests=(tests/*.test.js); tests=(${tests:#tests/load.test.js})
 for s in 1 2 3 4 5 6; do nice -n 10 node --test --test-concurrency=2 --test-shard=$s/6 $tests > $log/unit$s.log 2>&1 & done
 (nice -n 10 npx vite build --outDir $dir/dist --emptyOutDir > $log/build.log 2>&1; print "exit $?" >> $log/build.log) &
 (VITE_DIAG=1 nice -n 10 npx vite build --outDir $dir/diag --emptyOutDir > $log/diag.log 2>&1; print "exit $?" >> $log/diag.log) &
 wait
 node --test tests/load.test.js > $log/unit7.log 2>&1
 n=$(grep -hE '^ℹ fail' $log/unit?.log | awk '{s+=$3;n++}END{print n":"s}')
 print "pass $(grep -hE '^ℹ pass' $log/unit?.log | awk '{s+=$3}END{print s}'), shards:fail $n"
 [[ $n == 7:0 ]] || { grep -hE '^\s*✖' $log/unit?.log | sort -u; stop 'unit tests' }
 for f in build diag; do grep -q '^exit 0' $log/$f.log || { tail -5 $log/$f.log; stop $f }; done
 # The browser tests need the page's test hooks, which the released build leaves out.
 ln -sfn $dir/diag $tree/dist
 export BUILT=$tree KINGSWAKE_BUILD=$tree/dist
 (perl -e 'alarm 280;exec @ARGV' node tests/ownership.mjs > $log/ownership.log 2>&1; print "exit $?" >> $log/ownership.log) &
 (ONLY=Key perl -e 'alarm 280;exec @ARGV' node tests/opening.mjs > $log/opening.log 2>&1; print "exit $?" >> $log/opening.log) &
 (perl -e 'alarm 280;exec @ARGV' node tests/company.mjs > $log/company.log 2>&1; print "exit $?" >> $log/company.log) &
 wait
 for f in ownership opening company; do print "$f: $(tail -n 2 $log/$f.log | cut -c1-200 | tr '\n' ' ')"; done
 for f in ownership opening company; do grep -q '^exit 0' $log/$f.log || stop $f; done
 # What did not change since the last release is not pressed again.
 local old=$live/$(header x-kingswake)/dist b p; n=0
 if [[ -d $old ]]; then
  for b in $old/**/*.br(.N); do p=${${b#$old/}%.br}; if cmp -s $old/$p $dir/dist/$p; then cp $b $dir/dist/$p.br; touch $dir/dist/$p.br; n=$((n+1)); fi; done
 fi
 print "$n pressed files reused, $(DIST=$dir/dist node tools/press.mjs | tail -1)"
 # The cluster's own first question, asked of the build that is released.
 local save=$(mktemp -d $work/smoke.XXXXXX) pid ok
 PORT=4512 KINGSWAKE_DATA=$save KINGSWAKE_BUILD=$dir/dist node server/index.js > $log/smoke.log 2>&1 & pid=$!
 sleep 4
 node deploy/smoke.mjs http://127.0.0.1:4512 && node tests/webgpu-entry.mjs http://127.0.0.1:4512
 ok=$?; kill $pid; wait $pid 2>/dev/null; rm -rf $save
 [[ $ok == 0 ]] || stop smoke
 touch $dir/tested; print "tested $sha"
}

# Built, opened in a browser, and started once on a copy of the real save.
quick(){
 mkdir -p $log $dir; [[ -e $dir/tested ]] && return
 [[ -d $tree ]] || git -C $home worktree add -q --detach $tree $sha || stop worktree
 git -C $tree checkout -q --detach $sha || stop checkout
 [[ -z $(git -C $tree status --porcelain --untracked-files=no) ]] || stop 'the release tree has changes in it'
 ln -sfn $home/node_modules $tree/node_modules; cd $tree
 print "building $(git -C $tree log -1 --format='%h %s')"
 npx vite build --outDir $dir/dist --emptyOutDir > $log/build.log 2>&1 || { tail -5 $log/build.log; stop build }
 local old=$live/$(header x-kingswake)/dist b p save=$(mktemp -d $work/smoke.XXXXXX) pid ok=1 n
 if [[ -d $old ]]; then for b in $old/**/*.br(.N); do p=${${b#$old/}%.br}; cmp -s $old/$p $dir/dist/$p && { cp $b $dir/dist/$p.br; touch $dir/dist/$p.br }; done; fi
 DIST=$dir/dist node tools/press.mjs | tail -1
 cp -p $home/data/*.json $save/
 [[ -z ${KINGSWAKE_CONVERT:-} ]] || SAVES=$save node $KINGSWAKE_CONVERT || stop 'the copy of the save could not be changed'
 PORT=4512 KINGSWAKE_DATA=$save KINGSWAKE_BUILD=$dir/dist node server/index.js > $log/smoke.log 2>&1 & pid=$!
 for n in {1..40}; do curl -sf -m 2 http://127.0.0.1:4512/health > /dev/null && break; sleep .5; done
 node deploy/smoke.mjs http://127.0.0.1:4512 && node tests/webgpu-entry.mjs http://127.0.0.1:4512 && kill -0 $pid && ok=0
 kill $pid 2>/dev/null; wait $pid 2>/dev/null; rm -rf $save
 [[ $ok == 0 ]] || { tail -5 $log/smoke.log; stop smoke }
 touch $dir/quick; print "tried $sha"
}

golive(){
 [[ -e $dir/tested || -e $dir/quick ]] || stop 'that commit has not been tested'
 [[ -n ${BB_THREAD_ID:-} ]] || stop 'run this from a bb thread'
 local stamp=$(date +%m%d-%H%M) next backup pid f n
 next=$live/$stamp backup=$live/saves/$stamp
 [[ ! -e $next ]] || stop "$next is there already"
 git -C $tree checkout -q --detach $sha || stop checkout
 mkdir -p $next/public $next/node_modules $backup
 cp -R $tree/server $tree/shared $tree/package.json $next/ && cp -R $tree/public/lake $next/public/ && cp -R $home/node_modules/ws $next/node_modules/ && cp -R $dir/dist $next/dist || stop copy
 # Nobody is put off the lake in the middle of a game: empty twice, six seconds apart.
 while pid=$(lsof -nP -tiTCP:$port -sTCP:LISTEN); [[ -n $pid ]]; do
  if [[ $(header x-kingswake-playing) == 0 ]]; then sleep 6; [[ $(header x-kingswake-playing) == 0 ]] && break; fi
  sleep 5
 done
 cp -Rp $home/data $backup/before || stop 'the save could not be copied'
 if [[ -n $pid ]]; then
  kill -TERM $pid; for n in {1..60}; do kill -0 $pid 2>/dev/null || break; sleep .25; done
  kill -0 $pid 2>/dev/null && stop 'the old server did not stop'
 fi
 cp -Rp $home/data $backup/final || stop 'the save could not be copied'
 # A change to the saved lake itself is made once, here, by a file the release is given.
 [[ -z ${KINGSWAKE_CONVERT:-} ]] || SAVES=$home/data node $KINGSWAKE_CONVERT || stop 'the save could not be changed'
 bb terminal create --thread $BB_THREAD_ID --title Kingswake --command "cd $next && KINGSWAKE_DATA=$home/data KINGSWAKE_RELEASE=$stamp PORT=$port node server/index.js" || stop 'no terminal, and the server is down'
 for n in {1..40}; do [[ $(header x-kingswake) == $stamp ]] && break; sleep .5; done
 [[ $(header x-kingswake) == $stamp ]] || stop "the new server does not answer. The save is in $backup"
 for f in $backup/final/*.json; do cmp -s $f $home/data/${f:t} && print "same ${f:t}" || print "changed ${f:t}"; done
 print "live here: $stamp, save copied to $backup"
}

[[ $mode == quick ]] && { quick; golive; exit 0 }
[[ $mode == live ]] || check
[[ $mode == check ]] && exit 0
[[ $mode == live ]] || { git -C $home push -q origin $sha:main && print "pushed $sha" || stop push }
golive
