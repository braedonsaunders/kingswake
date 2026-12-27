"""Who gets built. tris is the closest level of detail."""
CAST={n:{} for n in 'sailor goodwife guard merchant docker raider smith maid elder captain archer brute crone lord abbess clerk deckhand rover cutthroat cook'.split()}
CAST['brute'].update(sleeve=19,wide=1)
