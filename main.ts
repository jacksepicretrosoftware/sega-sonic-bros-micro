// SEGASONIC BROS. (1992 Location Test Demake + Rumble | V1 + V2 Safe)
let state = "MENU" // "MENU" or "PLAY"
let is2P = false
let menuChoice = 1

// 5x5 board stored as 25 numbers (0=Empty, 1=Blue, 2=Red, 3=Yellow, 4=Skull)
let board: number[] = []
// Active 2x2 Sonic block: top-left (bx, by) and 4 colors [tl, tr, bl, br]
let bx = 1
let by = 0
let bTL = 1
let bTR = 1
let bBL = 1
let bBR = 2

let score = 0
let emeraldCharge = 0
let eggmanTimer = 0
let tick = 0

radio.setGroup(92)

function sfxBeep(freq: number, ms: number) {
    music.playTone(freq, ms)
}

function sfxRing() {
    music.playTone(988, 60)
    music.playTone(1319, 120)
}

function sfxEmerald() {
    music.playTone(523, 70)
    music.playTone(659, 70)
    music.playTone(784, 70)
    music.playTone(1046, 180)
}

function sfxRumble(pulses: number) {
    for (let i = 0; i < pulses; i++) {
        pins.digitalWritePin(DigitalPin.P1, 1) // External motor on Pin 1 (if wired)
        music.playTone(65, 45) // Deep bass buzz that vibrates the micro:bit V2 casing!
        pins.digitalWritePin(DigitalPin.P1, 0)
        basic.pause(25)
    }
}

function getCell(x: number, y: number): number {
    if (x < 0 || x > 4 || y < 0 || y > 4) return -1 // Wall/Floor
    return board[y * 5 + x]
}

function setCell(x: number, y: number, val: number) {
    if (x >= 0 && x <= 4 && y >= 0 && y <= 4) {
        board[y * 5 + x] = val
    }
}

function showMenu() {
    basic.clearScreen()
    if (menuChoice == 1) {
        // Classic 90s Arcade Cursor + "1P"
        basic.showLeds(`
            . . # . #
            # # # . #
            # . # . #
            . . # . .
            . # # # .
            `)
    } else {
        // Classic 90s Arcade Cursor + "2P"
        basic.showLeds(`
            . # # . #
            # . # . #
            # # # . #
            . # . . .
            . # # # .
            `)
    }
}

function spawnBlock() {
    bx = 1
    by = 0
    let mainColor = randint(1, 3)
    let trapColor = (mainColor % 3) + 1 // Always a different Sonic brother!
    bTL = mainColor
    bTR = mainColor
    bBL = mainColor
    bBR = trapColor
    // Game Over check if top spawn is blocked
    if (getCell(bx, 0) != 0 || getCell(bx + 1, 0) != 0) {
        sfxRumble(3)
        sfxBeep(196, 300)
        basic.showString("GAME OVER")
        basic.showNumber(score)
        state = "MENU"
        showMenu()
    }
}

function startGame() {
    board = []
    for (let i = 0; i < 25; i++) board.push(0)
    score = 0
    emeraldCharge = 0
    eggmanTimer = 0
    spawnBlock()
    state = "PLAY"
}

function drawBoard() {
    basic.clearScreen()
    for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 5; x++) {
            let v = getCell(x, y)
            if (v == 1) led.plotBrightness(x, y, 255) // Blue Sonic
            else if (v == 2) led.plotBrightness(x, y, 90) // Red Sonic
            else if (v == 3) led.plotBrightness(x, y, 25) // Yellow Sonic
            else if (v == 4 && (tick % 2 == 0)) led.plotBrightness(x, y, 180) // Blinking Skull
        }
    }
    // Draw falling 2x2 Sonic block
    let bColors = [bTL, bTR, bBL, bBR]
    let offsets = [[0, 0], [1, 0], [0, 1], [1, 1]]
    for (let i = 0; i < 4; i++) {
        let px = bx + offsets[i][0]
        let py = by + offsets[i][1]
        let c = bColors[i]
        if (c == 1) led.plotBrightness(px, py, 255)
        else if (c == 2) led.plotBrightness(px, py, 90)
        else led.plotBrightness(px, py, 25)
    }
}
function applyGravity() {
    for (let x = 0; x < 5; x++) {
        for (let y = 3; y >= 0; y--) {
            let v = getCell(x, y)
            if (v != 0) {
                let ny = y
                while (ny < 4 && getCell(x, ny + 1) == 0) {
                    ny++
                }
                if (ny != y) {
                    setCell(x, ny, v)
                    setCell(x, y, 0)
                }
            }
        }
    }
}

// SegaSonic Bros. Encircling Check: Clears any cell trapped by 1 matching Sonic color + walls!
function checkEncircle() {
    let cleared = 0
    for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 5; x++) {
            let center = getCell(x, y)
            if (center != 0) {
                let neighbors = [getCell(x, y - 1), getCell(x, y + 1), getCell(x - 1, y), getCell(x + 1, y)]
                let ringColor = 0
                let surrounded = true
                for (let n of neighbors) {
                    if (n == -1) continue // Walls/floor count as border!
                    if (n == 0 || n == 4 || n == center) {
                        surrounded = false
                        break
                    }
                    if (ringColor == 0) ringColor = n
                    else if (ringColor != n) {
                        surrounded = false
                        break
                    }
                }
                if (surrounded && ringColor != 0) {
                    setCell(x, y, 0)
                    cleared++
                }
            }
        }
    }
    if (cleared > 0) {
        sfxRing()
        sfxRumble(cleared) // Rumble scales with how many Sonics you popped!
        score += cleared * 20
        emeraldCharge += cleared
        if (is2P) radio.sendNumber(cleared) // Send Eggman Skulls to friend!
        applyGravity()
        if (emeraldCharge >= 4) {
            // CHAOS EMERALD BLAST! Wipes out the bottom row with heavy rumble!
            emeraldCharge = 0
            sfxEmerald()
            sfxRumble(4)
            basic.showIcon(IconNames.Diamond)
            basic.pause(150)
            for (let x = 0; x < 5; x++) setCell(x, 4, 0)
            applyGravity()
        }
    }
}

function lockBlock() {
    setCell(bx, by, bTL)
    setCell(bx + 1, by, bTR)
    setCell(bx, by + 1, bBL)
    setCell(bx + 1, by + 1, bBR)
    applyGravity()
    checkEncircle()
    spawnBlock()
}

function dropSkull() {
    let col = randint(0, 4)
    if (getCell(col, 0) == 0) {
        setCell(col, 0, 4)
        applyGravity()
        sfxRumble(1)
        sfxBeep(220, 90)
    }
}

// 90s Arcade Boot Splash
sfxEmerald()
basic.showString("SONIC BROS")
showMenu()

// Button A: Toggle 90s 1P/2P Cursor OR Rotate 2x2 Sonic Block Clockwise
input.onButtonPressed(Button.A, function () {
    if (state == "MENU") {
        sfxBeep(523, 50)
        menuChoice = (menuChoice == 1) ? 2 : 1
        showMenu()
    } else if (state == "PLAY") {
        sfxBeep(659, 40)
        let temp = bTL
        bTL = bBL
        bBL = bBR
        bBR = bTR
        bTR = temp
        drawBoard()
    }
})

// Button B: Start Game OR Hard-Drop 2x2 Block
input.onButtonPressed(Button.B, function () {
    if (state == "MENU") {
        sfxRing()
        is2P = (menuChoice == 2)
        startGame()
    } else if (state == "PLAY") {
        sfxBeep(330, 50)
        while (by < 3 && getCell(bx, by + 2) == 0 && getCell(bx + 1, by + 2) == 0) {
            by++
        }
        lockBlock()
        drawBoard()
    }
})

// Receive Eggman Skulls from Friend in 2P Radio VS!
radio.onReceivedNumber(function (receivedNumber) {
    if (state == "PLAY" && is2P) {
        for (let i = 0; i < receivedNumber; i++) {
            dropSkull()
        }
    }
})

// Main Gravity & Tilt Steering Loop
basic.forever(function () {
    if (state == "PLAY") {
        tick++
        // Tilt Left / Right steering
        let tiltX = input.acceleration(Dimension.X)
        if (tiltX < -250 && bx > 0 && getCell(bx - 1, by) == 0 && getCell(bx - 1, by + 1) == 0) {
            bx--
        } else if (tiltX > 250 && bx < 3 && getCell(bx + 2, by) == 0 && getCell(bx + 2, by + 1) == 0) {
            bx++
        }

        // Fall 1 step every 3 ticks
        if (tick % 3 == 0) {
            if (by < 3 && getCell(bx, by + 2) == 0 && getCell(bx + 1, by + 2) == 0) {
                by++
            } else {
                lockBlock()
            }
        }

        // In 1P Mode, Dr. Eggman drops a blinking Skull every 25 ticks!
        if (!is2P) {
            eggmanTimer++
            if (eggmanTimer >= 25) {
                eggmanTimer = 0
                dropSkull()
            }
        }

        drawBoard()
        basic.pause(220)
    }
})
