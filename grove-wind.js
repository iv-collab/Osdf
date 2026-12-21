// The long and short pressure fronts travel east at the same speed. The
// extra bend across each front keeps distant rows from swaying in unison.
// Weather changes amplitude only. Multiplying a changing wind speed by the
// total game time would make the animation jump late in a match.
export function windPressure(x,z,time){
 const east=x-3.6*time
 const front=.37*east+.09*z+.86*Math.sin(.12*east+.26*z)
 return .85+.46*Math.sin(front)+.23*Math.sin(.68*east-.22*z)
}
export const windGLSL=/* glsl */`
 float windPressure(vec2 point,float clockTime){
   float east=point.x-3.6*clockTime;
   float front=.37*east+.09*point.y+.86*sin(.12*east+.26*point.y);
   return .85+.46*sin(front)+.23*sin(.68*east-.22*point.y);
 }
`
