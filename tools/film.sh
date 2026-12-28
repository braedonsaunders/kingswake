#!/bin/zsh
# Cuts the shots of tools/film.mjs into the film behind the title page.
#   zsh tools/film.sh [folder with the shots]
set -e
cd ${0:A:h}/..
F=${1:-$HOME/.scratch/tmp/kingswake/film}
shots=(bay mast quay steam) long=(14 11 11 10.5) d=2
# A little contrast and colour on top of what the game drew, as on the still.
grade="curves=all='0/0 0.05/0.005 0.25/0.2 0.5/0.535 0.75/0.835 0.91/1 1/1',eq=saturation=1.12"
in=() graph="" ; n=${#shots}
for i in {1..$n};do in+=(-ss 0.7 -t $long[$i] -i $F/$shots[$i].webm);graph+="[$((i-1)):v]fps=30,scale=1920:1080:flags=lanczos,$grade,format=yuv420p,setpts=PTS-STARTPTS,settb=1/30[s$i];";done
# The last shot melts into the first one, so that it never ends: the film starts
# d seconds into the bay, and what was cut off comes back at the end.
graph+="[s1]split[a][b];[a]trim=$d,setpts=PTS-STARTPTS[x1];[b]trim=0:$d,setpts=PTS-STARTPTS[e];"
at=$((long[1]-d))
for i in {2..$n};do graph+="[x$((i-1))][s$i]xfade=transition=fade:duration=$d:offset=$((at-d))[x$i];";at=$((at+long[i]-d));done
graph+="[x$n][e]xfade=transition=fade:duration=$d:offset=$((at-d))[film]"
ffmpeg -v error -y $in -filter_complex $graph -map "[film]" -c:v libx264 -crf 12 -preset fast $F/master.mp4
ffmpeg -v error -y -i $F/master.mp4 -c:v libsvtav1 -preset 4 -crf ${CRF_AV1:-41} -g 150 -svtav1-params tune=0:film-grain=0 -pix_fmt yuv420p10le -an -movflags +faststart public/art/kingswake.webm &
ffmpeg -v error -y -i $F/master.mp4 -vf scale=1600:-2 -c:v libx264 -crf ${CRF_264:-27} -preset slower -profile:v high -pix_fmt yuv420p -an -movflags +faststart public/art/kingswake.mp4 &
wait
ffmpeg -v error -y -i $F/master.mp4 -frames:v 1 $F/first.png && $HOME/.scratch/tmp/kingswake/geoenv/bin/python -c "import sys;from PIL import Image;Image.open(sys.argv[1]).convert(\"RGB\").save(sys.argv[2],quality=84,method=6)" $F/first.png public/art/kingswake.webp
ls -la public/art/kingswake.*
