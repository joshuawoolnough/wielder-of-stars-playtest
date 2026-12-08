import {drawStudentFrame} from './ui-assets.js';
// Carousel motion belongs to CSS. Illustrated students remain portrait-grade in every card.
export class CarouselPreview{
 constructor(canvas,avatar){this.canvas=canvas;canvas.dataset.texture='illustrated-'+avatar.id;canvas.dataset.idleFrame='0';drawStudentFrame(canvas,avatar,'preview');}
 stop(){} // Asynchronous portrait loads are guarded by drawStudentFrame's canvas token.
}
