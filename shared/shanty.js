// Lake time runs in seconds. Everybody sees the same departure, even
// when they reconnect partway through it.
export const raidSeconds=54
export const mornings=['shanty.line','shanty.canoe','shanty.watch']
export const atShanty=p=>mornings.some(id=>p.jobs?.open?.[id])
export const fishingMark={x:-36402,z:7955}
