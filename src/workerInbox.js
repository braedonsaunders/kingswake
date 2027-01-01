// The road chart is fetched while a worker starts, and a message that comes
// before onmessage is set is lost. Import this first, then open the box.
const kept=[],hold=e=>kept.push(e)
self.addEventListener('message',hold)
export function receive(take){
 self.removeEventListener('message',hold)
 self.onmessage=take
 for(const e of kept.splice(0))take(e)
}
