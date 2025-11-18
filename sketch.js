// --- 전역 변수 설정 ---
let balls = [];
let gravity = 0.6;
let restitution = 0.4;
let collisionIterations = 8;

// ⭐⭐ 공 이미지 변수 복원 ⭐⭐
let stripedBallImage1;
let stripedBallImage2;
let eyesBallImage;
let allBallImages = []; // 공 이미지 배열 복원

// 원본 이미지 크기 (기준값)
const ORIGINAL_WIDTH = 1920;
const ORIGINAL_HEIGHT = 1080;
const ORIGINAL_BALL_RADIUS = 70;
const MIN_BALL_RADIUS = 20;

// --- 중앙 객체 이미지 변수 ---
let centerObjectImage; // ⭐ sight2.png를 담을 변수
const centerObjectImageWidth = 500; // 기준 너비
let centerObjectImageHeight; // 기준 높이 (setup에서 자동 계산됨)
let sightAspectRatio = 1; // sight2.png의 원본 비율 저장

// 반응형 좌표 및 크기 변수
let currentBallRadius;
let currentCenterObjectImageWidth;
let currentCenterObjectImageHeight;

let centerObjectX;
let centerObjectY;


function preload() {
    // ⭐⭐ 공 이미지 로드 복원 ('image/' 경로)
    stripedBallImage1 = loadImage('image/striped_ball.png');
    stripedBallImage2 = loadImage('image/striped_ball2.png');
    eyesBallImage = loadImage('image/eyes.png');

    // ⭐ sight2.png 로드
    centerObjectImage = loadImage('image/sight2.png');
    
    // ⭐ 공 이미지 배열에 추가
    allBallImages.push(stripedBallImage1);
    allBallImages.push(stripedBallImage2);
    allBallImages.push(eyesBallImage);
}

function setup() {
    // ⭐⭐ 원본 비율 계산 (이미지 눌림 방지) ⭐⭐
    if (centerObjectImage && centerObjectImage.width > 0 && centerObjectImage.height > 0) {
        sightAspectRatio = centerObjectImage.width / centerObjectImage.height;
        // 기준 높이를 원본 비율에 맞게 재설정
        centerObjectImageHeight = centerObjectImageWidth / sightAspectRatio;
    } else {
        console.error("sight2.png 로드 실패 또는 크기 0. 1:1 비율로 대체.");
        sightAspectRatio = 1; // Failsafe
        centerObjectImageHeight = centerObjectImageWidth;
    }

    createCanvas(windowWidth, windowHeight);
    imageMode(CENTER);
    noStroke();
    
    // noCursor(); // 시스템 커서 숨기기 제거

    recalculateSizes();
    // currentActiveCursorImage = defaultCursorImage; // 커서 로직 제거
}

function resetSketch() {
    balls = [];
}


function recalculateSizes() {
    let widthRatio = width / ORIGINAL_WIDTH;
    let heightRatio = height / ORIGINAL_HEIGHT;
    
    let primaryScale = min(widthRatio, heightRatio);
    
    currentBallRadius = max(ORIGINAL_BALL_RADIUS * primaryScale, MIN_BALL_RADIUS);
    
    // --- ⬇️ 이미지 스케일링 (비율 유지) ⬇️ ---

    // 1. sight2.png
    let minSightWidth = 200;
    let desiredSightWidth = centerObjectImageWidth * primaryScale;
    currentCenterObjectImageWidth = max(desiredSightWidth, minSightWidth);
    currentCenterObjectImageHeight = currentCenterObjectImageWidth / sightAspectRatio;

    // --- ⬆️ 이미지 스케일링 완료 ⬆️ ---

    // ⭐⭐ 수직 중앙 정렬 로직 (이미지 1개) ⭐⭐
    let totalContentHeight = currentCenterObjectImageHeight;
    let topStartingY = (height / 2) - (totalContentHeight / 2);

    centerObjectY = topStartingY + (currentCenterObjectImageHeight / 2);
    centerObjectX = width / 2;

    for (let b of balls) {
        b.r = currentBallRadius;
    }
}


function draw() {
    if (balls.length < 100 && frameCount % 5 === 0) {
        let x = random(width);
        let y = random(-300, -50);
        balls.push(new Ball(x, y, currentBallRadius));
    }

    background(0);
    
    // ⭐ 커서 변경 로직 모두 제거
    
    // 중앙 객체 그리기 (sight2.png)
    if (centerObjectImage) {
        push();
        imageMode(CENTER);
        
        // 1. sight2.png
        image(centerObjectImage, centerObjectX, centerObjectY, currentCenterObjectImageWidth, currentCenterObjectImageHeight);
        
        pop();
    }

    // 물리 시뮬레이션 업데이트
    for (let b of balls) {
        b.update(); // ⭐ 인자값 제거
    }

    // 공끼리 충돌 처리 (변경 없음)
    for (let k = 0; k < collisionIterations; k++) {
        for (let i = 0; i < balls.length; i++) {
            let b = balls[i];
            for (let j = i + 1; j < balls.length; j++) {
                b.collide(balls[j]);
            }
        }
    }

    // 공 그리기
    for (let b of balls) {
        b.display();
    }
    
    // 커서 그리기 로직 제거
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    recalculateSizes();
}


function mouseClicked() {
    // ⭐⭐ 클릭 로직 수정: 오직 스케치 리셋 기능만 남김
    resetSketch();
}


class Ball {
    constructor(x, y, r) {
        this.x = x;
        this.y = y;
        this.r = r;
        this.vx = random(-0.2, 0.2);
        this.vy = 0;

        this.angle = random(TWO_PI);
        this.angularVelocity = random(-0.01, 0.01);

        // ⭐⭐ 수정: 공 이미지 랜덤 할당 복원 ⭐⭐
        this.assignedImage = random(allBallImages); 

        this.color = color(random(150, 255), random(120, 220), random(200, 255), 255);
    }

    // ⭐⭐ update 함수 (모든 인자 제거) ⭐⭐
    update() {
        this.vy += gravity;
        this.x += this.vx;
        this.y += this.vy;

        this.angle += this.angularVelocity;
        this.angularVelocity *= 0.99;

        // 바닥 및 벽 충돌 처리 (변경 없음)
        if (this.y + this.r > height) {
            this.y = height - this.r;
            this.vy *= -restitution;
            this.vx *= 0.95;
            this.angularVelocity *= 0.8;

            if (abs(this.vy) < 0.1 && abs(this.vx) < 0.1) {
                this.vy = 0;
                this.vx = 0;
                this.angularVelocity = 0;
            }
        }
        if (this.x - this.r < 0) {
            this.x = this.r;
            this.vx *= -restitution;
            this.angularVelocity *= 0.8;
        } else if (this.x + this.r > width) {
            this.x = width - this.r;
            this.vx *= -restitution;
            this.angularVelocity *= 0.8;
        }

        // 1. sight2.png와의 충돌 처리
        this.handleRectCollision(centerObjectX, centerObjectY, currentCenterObjectImageWidth, currentCenterObjectImageHeight);
        
        // (다른 이미지 충돌 로직 모두 제거)
    }

    handleRectCollision(rectX, rectY, rectW, rectH) {
        let halfW = rectW / 2;
        let halfH = rectH / 2;

        let closestX = constrain(this.x, rectX - halfW, rectX + halfW);
        let closestY = constrain(this.y, rectY - halfH, rectY + halfH);

        let dx = closestX - this.x;
        let dy = closestY - this.y;
        let dist = sqrt(dx * dx + dy * dy);

        if (dist < this.r) {
            // 위치 보정 마진을 1.0으로 설정하여 오버슈트를 방지 (떨림 방지)
            let overlap = this.r - dist + 1.0;
            let angle = atan2(dy, dx) + PI;

            this.x += overlap * cos(angle);
            this.y += overlap * sin(angle);

            let nx = cos(angle);
            let ny = sin(angle);
            let tx = -ny;
            let ty = nx;

            let normalVelocity = this.vx * nx + this.vy * ny;
            let tangentVelocityX = this.vx - normalVelocity * nx;
            let tangentVelocityY = this.vy - normalVelocity * ny;

            let collisionRestitution = restitution;
            // 사각형의 윗면 충돌 시 튕김을 0으로 설정하여 공이 위에 잘 얹히게 함
            if (ny < -0.8 && normalVelocity < 0) {
                collisionRestitution = 0.0;
            }
              
            normalVelocity *= -collisionRestitution;

            this.vx = normalVelocity * nx + tangentVelocityX;
            this.vy = normalVelocity * ny + tangentVelocityY;

            let relativeTangentVelocity = this.vx * tx + this.vy * ty;
            let frictionFactor = 0.05;
            let impulse = relativeTangentVelocity * frictionFactor;
            this.angularVelocity -= impulse / (this.r * this.r) * 0.05;

            this.vx -= impulse * tx;
            this.vy -= impulse * ty;
            
            // 속도가 매우 낮으면 멈춤 처리 (Sleeping 로직)
            if (ny < -0.8 && abs(this.vy) < 0.15 && abs(this.vx) < 0.15) {
                this.vy = 0;
                this.vx = 0;
                this.angularVelocity = 0;
            }
        }
    }

    collide(other) {
        let dx = other.x - this.x;
        let dy = other.y - this.y;
        let dist = sqrt(dx * dx + dy * dy);
        let minDist = this.r + other.r;

        if (dist < minDist) {
            let overlap = (minDist - dist + 0.05);
            let angle = atan2(dy, dx);

            let m1 = this.r * this.r;
            let m2 = other.r * other.r;
            let totalMass = m1 + m2;

            let thisMoveRatio = m2 / totalMass;
            let otherMoveRatio = m1 / totalMass;

            this.x -= (overlap * thisMoveRatio) * cos(angle);
            this.y -= (overlap * thisMoveRatio) * sin(angle);
            other.x += (overlap * otherMoveRatio) * cos(angle);
            other.y += (overlap * otherMoveRatio) * sin(angle);

            let nx = cos(angle);
            let ny = sin(angle);
            let tx = -ny;
            let ty = nx;

            let v1n = this.vx * nx + this.vy * ny;
            let v1t = this.vx * tx + this.vy * ty;
            let v2n = other.vx * nx + other.vy * ny;
            let v2t = other.vx * tx + other.vy * ty;

            let v1n_after = (v1n * (m1 - m2) + 2 * m2 * v2n) / (m1 + m2) * restitution;
            let v2n_after = (v2n * (m2 - m1) + 2 * m1 * v1n) / (m1 + m2) * restitution;

            let frictionFactor = 0.05;
            let relativeTangentVelocity = v1t - v2t;
            let impulse = relativeTangentVelocity * frictionFactor;

            this.angularVelocity -= impulse / (this.r * this.r) * 0.05;
            other.angularVelocity += impulse / (other.r * other.r) * 0.05;

            v1t -= impulse;
            v2t += impulse;

            this.vx = v1t * tx + v1n_after * nx;
            this.vy = v1t * ty + v1n_after * ny;
            other.vx = v2t * tx + v2n_after * nx;
            other.vy = v2t * ty + v2n_after * ny;
        }
    }

    display() {
        // ⭐⭐ 수정: 공 이미지 그리기 로직 복원 ⭐⭐
        if (this.assignedImage && this.assignedImage.width > 1) { // .width > 1은 로드 성공 확인용
            push();
            translate(this.x, this.y);
            rotate(this.angle);
            imageMode(CENTER);
            image(this.assignedImage, 0, 0, this.r * 2, this.r * 2);
            pop();
        } else {
            // 이미지 로드 실패 시 단색 원으로 대체
            fill(this.color);
            ellipse(this.x, this.y, this.r * 2);
        }
    }
}