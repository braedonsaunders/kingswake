// Short interactive flight lesson offered at every seaplane base.
const {abs,atan2,sin,cos}=Math
const wrap=a=>atan2(sin(a),cos(a))
export const lessonReward=15
export const lessonSteps=[
 {id:'throttle',title:'Open the throttle',goal:'Run the floats past 45 km/h on open water.',kb:'Hold <kbd>W</kbd> for full power',pad:'Hold {RT} for full power'},
 {id:'liftoff',title:'Lift off',goal:'Climb past 10 m above the lake.',kb:'Hold <kbd>W</kbd> and <kbd>Space</kbd> to climb',pad:'Hold {RT} and {jump} to climb'},
 {id:'turn',title:'Bank into a turn',goal:'Steer smoothly through a 60° turn in flight.',kb:'Bank with <kbd>A</kbd> or <kbd>D</kbd> in the air',pad:'Bank with {LS} in the air'},
 {id:'land',title:'Land on the water',goal:'Ease power, level the wings, and settle down on the lake.',kb:'Ease with <kbd>S</kbd>, descend <kbd>X</kbd>, touch down level',pad:'Ease with {LT}, descend {dodge}, touch down level'},
 {id:'tieup',title:'Tie up',goal:'Bring her to a stop and step off the plane.',kb:'Stop on the water and press <kbd>E</kbd>',pad:'Stop on the water and press {interact}'}
]
export function advanceLesson(lesson,v,prevYaw){
 if(!lesson||!v||v.kind!=='plane')return false
 const before=lesson.step
 if(lesson.step===0&&(v.v>=12.5||v.air))lesson.step=1
 if(lesson.step===1&&v.air&&v.y>=10){lesson.step=2;lesson.turned=0}
 if(lesson.step===2&&v.air&&v.y>=4){
  const dy=abs(wrap(v.yaw-prevYaw))
  if(dy<1.2)lesson.turned=(lesson.turned||0)+dy
  if(lesson.turned>=1.05)lesson.step=3
 }
 if(lesson.step===3&&!v.air&&v.y<=.6&&abs(v.v)<6)lesson.step=4
 return lesson.step>before
}
