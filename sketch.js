// Hand Pose Detection with ml5.js
// https://thecodingtrain.com/tracks/ml5js-beginners-guide/ml5/hand-pose

let video;
let handPose;
let hands = [];
let bubbles = []; // 儲存所有水泡的陣列
let modelLoaded = false; // 用來追蹤模型是否載入完成

function preload() {
  // Initialize HandPose model with flipped video input
  handPose = ml5.handPose({ flipped: true }, () => {
    modelLoaded = true; // 模型載入成功的回呼
  });
}

function mousePressed() {
  console.log(hands);
}

function gotHands(results) {
  hands = results;
}

function setup() {
  // 使用適應螢幕大小的寬度，或維持 640x480
  let cnv = createCanvas(640, 480);
  
  // 針對手機瀏覽器優化
  let constraints = {
    video: {
      facingMode: "user" // 強制使用前鏡頭
    },
    audio: false
  };
  video = createCapture(constraints);
  video.size(640, 480);
  video.elt.setAttribute('playsinline', ''); // 關鍵：防止 iOS 自動跳全螢幕
  video.hide();

  // Start detecting hands
  handPose.detectStart(video, gotHands);
}

function draw() {
  // 1. 處理影像鏡像：讓視訊跟偵測座標同步
  push();
  translate(width, 0);
  scale(-1, 1);
  if (video) {
    image(video, 0, 0, width, height);
  }
  pop();

  // 在視訊畫面上方置中顯示文字
  push();
  fill(255);
  stroke(0); // 增加黑色描邊
  strokeWeight(3); // 描邊寬度
  textSize(32);
  textAlign(CENTER, TOP);
  text("413737122林紘祥", width / 2, 10);
  pop();

  // 狀態提示：如果模型還沒載入，在畫面上顯示文字
  if (!modelLoaded) {
    fill(255, 0, 0);
    noStroke();
    textSize(24);
    textAlign(CENTER, CENTER);
    text("正在載入手部偵測模型...", width / 2, height / 2);
    return; // 模型沒好就跳出 draw()
  }

  // 如果模型好了但沒偵測到手，也給提示
  if (hands.length === 0) {
    fill(0, 255, 0);
    noStroke();
    textSize(16);
    textAlign(LEFT, TOP);
    text("請將手放入鏡頭內...", 10, 10);
  }

  // 定義手指關鍵點編號區段
  const fingerSections = [
    [0, 1, 2, 3, 4],     // 大拇指
    [0, 5, 6, 7, 8],     // 食指 (連回手腕)
    [0, 9, 10, 11, 12],    // 中指
    [0, 13, 14, 15, 16],   // 無名指
    [0, 17, 18, 19, 20]    // 小指
  ];

  for (let hand of hands) {
    if (hand.confidence > 0.1) {
      // 1. 繪製手指連線 (骨架)
      strokeWeight(4);
      if (hand.handedness == "Left") {
        stroke(255, 0, 255); // 左手紫色
      } else {
        stroke(255, 255, 0); // 右手黃色
      }

      noFill();
      for (let section of fingerSections) {
        for (let j = 0; j < section.length - 1; j++) {
          let pt1 = hand.keypoints[section[j]];
          let pt2 = hand.keypoints[section[j + 1]];
          line(pt1.x, pt1.y, pt2.x, pt2.y);
        }
      }

      // 2. 繪製關鍵點圓圈 (節點)
      for (let i = 0; i < hand.keypoints.length; i++) {
        let keypoint = hand.keypoints[i];
        noStroke();
        if (hand.handedness == "Left") {
          fill(255, 0, 255);
        } else {
          fill(255, 255, 0);
        }
        circle(keypoint.x, keypoint.y, 12);
      }

      // 3. 在指尖 (4, 8, 12, 16, 20) 產生水泡
      const tipIds = [4, 8, 12, 16, 20];
      for (let id of tipIds) {
        let kp = hand.keypoints[id];
        // 當偵測到手時，以 10% 機率從指尖產生新水泡
        if (random() < 0.1) {
          bubbles.push(new Bubble(kp.x, kp.y));
        }
      }
    }
  }

  // 更新並繪製所有飄浮的水泡
  for (let i = bubbles.length - 1; i >= 0; i--) {
    bubbles[i].update();
    bubbles[i].display();
    if (bubbles[i].isFinished()) {
      bubbles.splice(i, 1); // 當透明度降為 0 或飄出畫面時「破掉」
    }
  }
}

// 定義水泡類別
class Bubble {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = random(5, 15);
    this.vy = random(1, 3);    // 上升速度
    this.alpha = 200;          // 初始透明度
    this.drift = random(-0.5, 0.5); // 左右微幅漂移
  }
  update() {
    this.y -= this.vy;         // 往上竄升
    this.x += this.drift;      // 左右擺動
    this.alpha -= 4;           // 漸漸變透明
    this.size += 0.2;          // 飄上去時稍微變大
  }
  display() {
    stroke(255, this.alpha);
    strokeWeight(1);
    noFill();
    circle(this.x, this.y, this.size);
  }
  isFinished() {
    return this.alpha <= 0 || this.y < -this.size;
  }
}
