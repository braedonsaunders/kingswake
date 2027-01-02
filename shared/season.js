// Local records suggest complete cover around Dec 8 and ice-out around
// Apr 28–29. The timing of individual bays, the strength curve and open
// packet channels are game rules. No real-world ice advice is implied.
// https://lastlake.ca/lakes/nipissing/
// https://www.ufrca.com/ice-out-dates
// The Larocques hauled hay across Nipissing by horse and sled.
// https://www.northbaymuseum.com/farmsofnorthbay/larocquefarm
// https://everydaylillie.com/2023/02/15/ontarios-ice-harvest-history/
export const lakeDay=2400,monthDays=12,yearDays=144
export const months=['January','February','March','April','May','June','July','August','September','October','November','December']
const seasons=['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter']
const mod=(x,n)=>((x%n)+n)%n
// Solar noon stays fixed as winter takes daylight from both ends.
export const daylightSpan=cold=>1580-720*cold
export const sinceDawn=(time,span)=>mod(time-680+span*.5,lakeDay)
// The existing clock reads 06:12 at world time zero. Months change at
// local midnight. A test save can choose any date without resetting time.
export function yearStartFor(time,month=7,day=1){
 return (Math.floor((time+620)/lakeDay)-(month-1)*monthDays-day+1)*lakeDay-620
}
export const dayOfYear=w=>mod((w.time-(w.yearStart??yearStartFor(0)))/lakeDay,yearDays)
export function calendar(w){
 const d=dayOfYear(w),n=Math.floor(d/monthDays)
 return {month:n+1,name:months[n],day:1+Math.floor(d%monthDays),season:seasons[n]}
}
export function dateLine(w){
 const t=mod(w.time+620,lakeDay),h=Math.floor(t/100),m=Math.floor(t%100*.12)*5
 return months[Math.floor(dayOfYear(w)/monthDays)]+' · '+(h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' am':' pm')
}
const smooth=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export function seasonAt(w){
 const d=dayOfYear(w),winter=d<72?d+yearDays:d
 const leaves=smooth(d,96,111)*(1-smooth(d,113,127))
 const bare=smooth(winter,112,128)*(1-smooth(winter,187,201))
 const snow=smooth(winter,122,139)*(1-smooth(winter,177,193))
 // The first and last thin ice is in sheltered bays. The open lake
 // reaches the same stage several days later in winter, earlier in spring.
 const ice=Math.min(smooth(winter,129,151),1-smooth(winter,172,192))
 const cold=smooth(winter,98,143)*(1-smooth(winter,157,207))
 return {leaves,bare,snow,ice,cold}
}

const freeze=129,thaw=44
export const frozenFields=w=>{
 if(w?.yearStart==null)return false
 const d=dayOfYear(w)
 return d>=freeze||d<thaw
}
export const southForWinter=w=>{
 if(w?.yearStart==null)return false
 const d=dayOfYear(w)
 return d>=120||d<46
}

// Milking and laying happen every half day. Count frozen harvests even
// across New Year or a very long absence, without stepping through days.
export function frozenPeriods(w,at,n){
 if(!n||w.yearStart==null)return 0
 const span=yearDays*2,length=(yearDays-freeze+thaw)*2
 const count=i=>{const year=Math.floor(i/span);return year*length+Math.min(length,i-year*span+1)}
 const first=Math.floor((at-w.yearStart)/(lakeDay/2))-freeze*2
 return count(first+n)-count(first)
}

// Real seconds to the last stretch of daylight. The Borrower comes out
// forty seconds before the sun sets. The West Bay fire needs full dark.
export function untilEvening(w,early=0,time=w.time){
 const span=daylightSpan(seasonAt(w).cold)
 return Math.max(0,span-sinceDawn(time,span)-early)
}
export function waitLength(seconds){
 const n=Math.ceil(seconds)
 return (n>=60?Math.floor(n/60)+'m ':'')+n%60+'s'
}
