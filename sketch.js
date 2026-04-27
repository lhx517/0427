// Hand Pose Detection with ml5.js
// https://thecodingtrain.com/tracks/ml5js-beginners-guide/ml5/hand-pose

let video;
let handPose;
let hands = [];

function preload() {
  // Initialize HandPose model with flipped video input
  handPose = ml5.handPose({ flipped: true });
}

function mousePressed() {
  console.log(hands);
}

function gotHands(results) {
  hands = results;
}

function setup() {
  createCanvas(640, 480);
  video = createCapture(VIDEO, { flipped: true });
  video.hide();

  // Start detecting hands
  handPose.detectStart(video, gotHands);
}

function draw() {
  image(video, 0, 0);

  // Ensure at least one hand is detected
  if (hands.length > 0) {
    for (let hand of hands) {
      if (hand.confidence > 0.1) {
        // 1. 繪製連線 (手部骨架)
        strokeWeight(4); // 設定線條粗細
        if (hand.handedness == "Left") {
          stroke(255, 0, 255); // 左手紫色
        } else {
          stroke(255, 255, 0); // 右手黃色
        }

        // 定義你要求的串接區段
        const connections = [
          [0, 1, 2, 3, 4],    // 0 到 4
          [5, 6, 7, 8],       // 5 到 8
          [9, 10, 11, 12],    // 9 到 12
          [13, 14, 15, 16],   // 13 到 16
          [17, 18, 19, 20]    // 17 到 20
        ];

        for (let conn of connections) {
          for (let i = 0; i < conn.length - 1; i++) {
            let pt1 = hand.keypoints[conn[i]];
            let pt2 = hand.keypoints[conn[i + 1]];
            line(pt1.x, pt1.y, pt2.x, pt2.y);
          }
        }

        // 2. 繪製關鍵點 (圓點)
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
      }
    }
  }
}
