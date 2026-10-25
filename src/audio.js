export class Player {
 constructor(make = url => new Audio(url)) { this.make=make; this.current=null; this.generation=0; }
 stop(){this.generation++;if(this.current){this.current.pause();this.current.currentTime=0;this.current=null;}}
 async play(url,volume){this.stop();const generation=this.generation;const audio=this.make(url);this.current=audio;audio.volume=volume;await audio.play();return this.generation===generation;}
}
