<template>
  <canvas id="swbganim" class="swbganim"></canvas>
</template>

<script>
export default {
  name: 'AnimatedBackground',
  props: {
  },
  computed: {},
  mounted() {
    const particleNum = 20;

    const canvas = document.querySelector('#swbganim');
    const context = canvas.getContext('2d');

    context.canvas.width = window.innerWidth - 20;
    context.canvas.height = window.innerHeight;

    let particleArray;

    function Particle(x, y, directionX, directionY, size, color){
      this.x = x;
      this.y = y;
      this.directionX = directionX;
      this.directionY = directionY;
      this.size = size;
      this.color = color;
    }

    Particle.prototype.draw = function(){
      context.beginPath();
      context.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
      context.lineWidth = 4;
      context.strokeStyle = 'white';
      context.stroke();
    }
    
    const particle1 = new Particle(10, 10, 1, 1, 20, 'white')

    particle1.draw();

    Particle.prototype.update = function(){
      if(this.x + this.size > canvas.width || this.x - this.size < 0){
        this.directionX = -this.directionX;
      }
      if(this.y + this.size > canvas.height ||this.y - this.size < 0){
        this.directionY = -this.directionY;
      }
      this.x += this.directionX;
      this.y += this.directionY;
      
      this.draw();
    }

    function init(){
      particleArray = [];
      for(let i=0; i < particleNum; i++){
        let size = Math.random() * 20;
        let x = Math.random() * (innerWidth - size * 2);
        let y = Math.random() * (innerHeight - size * 2);
        let directionX = (Math.random() * .4) - .2;
        let directionY = (Math.random() * .4) - .2;
        let color = 'white';
        
        particleArray.push(new Particle(x, y, directionX, directionY, size, color));
        
      } 
    }

    // animation loop 
    function animate(){
      requestAnimationFrame(animate);
      context.clearRect(0, 0, innerWidth, innerHeight);
      
      for(let i=0; i < particleArray.length; i++){
        particleArray[i].update();
      }
    }

    init();
    animate();

    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth - 20;
      canvas.height = window.innerHeight;
      init();
    })
  }
}
</script>

<style scoped lang="scss">
.swbganim {
  position: absolute;
  z-index: -1;
  opacity: 0.12;
  transition: 1s linear;
  left: 0;
  top: 0;
}
</style>
