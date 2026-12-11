export const shouldOfferBreak=session=>Number(session?.duration||0)>600000;
export const startBreak=(now=Date.now())=>({started:now,accumulated:0,paused:false,duration:300000});
export const pauseBreak=(rest,now=Date.now())=>rest?.paused?rest:{...rest,accumulated:rest.accumulated+Math.max(0,now-rest.started),paused:true};
export const resumeBreak=(rest,now=Date.now())=>!rest?.paused?rest:{...rest,started:now,paused:false};
export const breakRemaining=(rest,now=Date.now())=>Math.max(0,rest.duration-rest.accumulated-(rest.paused?0:Math.max(0,now-rest.started)));
