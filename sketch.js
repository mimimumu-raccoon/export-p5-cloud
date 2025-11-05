let textureBG;
let word = "a cloud never dies";
let w, h;
let margin = 15;
let padding = 30;
let particles = [];
let cloudMask; // for defining shaped region
let cloudW;
let cloudH;
let sizes = [100, 500, 5000];
let bg1;
let bg2;
let font;

async function setup() {
  //load image
  textureBG = await loadImage("01.jpg");
  //font
  font = await loadFont("Recoleta-Light.otf");
}

function draw() {
  //Create random dimetion canvas
  w = random(200, 800);
  h = random(200, 600);
  createCanvas(w, h);
  noStroke();

  print(floor(w), floor(h));
  
  // Define the gradient from top to bottom
  let grad = drawingContext.createLinearGradient(0, 10, 0, height);

  // saving the background colors 
  bg1 = color(random(255), random(255), random(255));
  bg2 = color(random(255), random(255), random(255));

  grad.addColorStop(0, bg1); // Cyan at the start
  grad.addColorStop(1, bg2); // Magenta at the end
  drawingContext.fillStyle = grad;
  // Draw a rectangle that fills the canvas with the gradient
  drawingContext.fillRect(0, 0, w, h);

  
  //draw two background clouds 
  blendMode(SOFT_LIGHT);
  tint(180);
  drawCloud(
    random(w * 0.3, w * 0.45),
    random(h * 0.4, h * 0.5),
    w * 0.3,
    w * 0.08
  );
  blendMode(OVERLAY); 
  tint(150);
  drawCloud(random(w * 0.1, w * 0.9), h * 0.8, w * 0.3, w * 0.08);

  //create a mask for the cloud region
  cloudMask = createGraphics(w, h);
  cloudMask.noStroke();

  if (w > 450 && h > 400) {
    cloudMask.ellipse(w * 0.46, h * 0.46, w * 0.6, h * 0.15);
    cloudMask.ellipse(w * 0.1, h * 0.1, w * 0.23, h * 0.11);
  } else if (w < h) {
    cloudMask.ellipse(w * 0.45, h * 0.1, w * 0.3, h * 0.05);
    cloudMask.ellipse(w * 0.45, h * 0.45, w * 0.4, h * 0.05);
    cloudMask.ellipse(w * 0.45, h * 0.8, w * 0.35, h * 0.1);
  } else {
    cloudMask.ellipse(w * 0.46, h * 0.36, w * 0.3, h * 0.2);
    cloudMask.ellipse(w * 0.46, h * 0.4, w * 0.66, h * 0.2);
  }

  // Generate particles
  for (let i = 0; i < random(900, 5000); i++) {
    // pick a random position
    let x = random(w);
    let y = random(h);

    // sample the mask: only accept if in mask (density > threshold)
    let c = cloudMask.get(floor(x), floor(y));

    if (c[0] > 128) {
      particles.push({
        x: x + random(-10, 10),
        y: y + random(-10, 10),
        size: random(-1, 3),
        alpha: random(sizes),
        xOff: 0,
        yOff: 0,
      });
    }
  }

  //My cloud
  let t = frameCount * 0.005;
  for (let p of particles) {
    // compute a local offset via noise
    let n = noise(p.x * 0.005, p.y * 0.005, t);
    p.xOff = map(n, 0, 1, -1, 1);
    p.yOff = map(n, 0, 1, -0.5, 0.5);
    filter(BLUR, random(0,1));
    
    // using a dice to choose what percentage of clouds need to be "colored", also using lerpColor() to make the bg colors blend in with white.
    let dice = random(100);
    if (dice <= 40) {
      let blendColor = lerpColor(bg1, color(255, 255, 255), random(0.5, 1));
      fill(blendColor);
    } else {
      fill(255, p.alpha);
    }

    drawCloud(p.x + p.xOff, p.y + p.yOff, p.size, p.size);
  }

  //TEXT
  fill("rgb(255,255,255)");
  textFont(font);
  textWeight(100);
  if (h > w) {
    let numLines = 4;
    let tSize = h / (numLines + 9);
    textSize(tSize);
  } else {
    let numLines = 4;
    let tSize = h / (numLines + 6);
    textSize(tSize);
  }

  function RandomTextPosit(word, yPos) {
    let tw = textWidth(word);
    let x = random(margin, w - tw);
    text(word, x, yPos);
  }

  RandomTextPosit("a", h * 0.1);
  RandomTextPosit("cloud", h * 0.3);
  RandomTextPosit("never", h * 0.7);
  RandomTextPosit("dies", h - margin);

  //Add Texture
  blendMode(OVERLAY);
  image(textureBG, 0, 0, w, h);
  noLoop();
}

// draw the cloud with a custom function
function drawCloud(x, y, w, h) {
  for (let i = 0; i < 100; i++) {
    let posX = x + random(-w / 2, w / 2);
    let posY = y + random(-h / 2, h / 2);
    let particleW = random(40);
    let particleH = random(20);
    let chooseShape = floor(random(3)); // return us numbers from 0-2!

    // this is for drawing different shapes to make up a cloud
    if (chooseShape === 0) {
      ellipse(posX, posY, particleW, particleH);
      
    } else if (chooseShape === 1) {
      push();
      translate(posX, posY);
      scale(particleW / 100, particleH / 100);
      ellipse(55, 30, 60, 40);
      ellipse(65, 50, 70, 40);
      ellipse(90, 40, 60, 40);
      ellipse(30, 45, 60, 45);
      pop();
      
    } else if (chooseShape === 2) {
      push();
      translate(posX, posY);
      scale(particleW / 50, particleH / 50);
      ellipse(x, y, w, h);
      ellipse(x + w * 0.4, y * 1.07, w * 0.9, h * 0.9);
      ellipse(x - w * 0.4, y * 1.06, w * 0.8, h * 0.9);
      ellipse(x, y * 1.1, w * 0.7, h * 0.7);
      pop();
    }
  }
}
