import {giro,vezes} from './motor.js';
// Rotação que deixa cada número do dado para cima (medida na malha do projeto).
const x=[1,0,0],z=[0,0,1],pi=Math.PI;
export const face=n=>[giro(z,-pi/2),giro(x,pi),giro(x,-pi/2),giro(x,pi/2),[0,0,0,1],giro(z,pi/2)][n-1];
export const dadoCom=(n,yaw=0)=>vezes(giro([0,1,0],yaw),face(n));
// d20: só as faces cujo número se lê bem na peça (as de dois dígitos saíram embaralhadas na malha original)
export const d20={"1": [0.0, -1.0, 0.0], "2": [0.6665, -0.7449, -0.0314], "3": [-0.3616, -0.7468, -0.5581], "4": [0.0868, -0.3316, -0.9394], "5": [0.72, -0.3323, -0.6092], "6": [-0.3067, -0.7471, 0.5898], "7": [0.7717, -0.3307, 0.5433], "8": [0.1654, -0.3307, 0.9291], "11": [0.8578, 0.3305, -0.3935], "20": [0.0, 1.0, 0.0]};
export const d20Com=n=>{const [a,b,c]=d20[n],l=Math.hypot(a,c)||1;return giro([-c/l,0,a/l],Math.acos(Math.min(1,b)));};
