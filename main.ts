// SEGASONIC BROS. v2.10 (1992 Sega System 32 32-Bit Arcade Audio | V1 + V2 Safe)
let state = "MENU" // "MENU" or "PLAY"
let is2P = false
let menuChoice = 1

let board: number[] = []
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
    // Crisp 32-bit arcade stereo ring shimmer!
    music.playTone(988, 35)
    music.playTone(1319, 35)
    music.playTone(1568, 35)
    music.playTone(2093, 90)
}

function sfxEmerald() {
    // Fast 32-bit System 32 PCM fanfare
    let notes = [523, 659, 784, 1046, 1319, 1568, 2093]
    for (let n of notes) {
        music.playTone(n, 35)
    }
}

// 1992 Sega System 32 PCM-Style Choir "SE-GA!" Chant
function speakSega() {
    // "SE-" (Shimmering 32-bit dual-chorus E5 major chord + "E" formant)
    for (let i = 0; i < 12; i++) {
        music.playTone(659, 5)   // E5
        music.playTone(663, 5)   // 32-bit PCM chorus detune
        music.playTone(784, 5)   // G5
        music.playTone(1840, 5)  // "E" vowel formant
        music.playTone(2637, 4)  // High PCM air shimmer
    }
    basic.pause(25)
    // "-GA!" (Full C5 major chorus + "A" formant + natural vocal falloff)
    for (let i = 0; i < 20; i++) {
        let bend = Math.idiv(i, 4)
        music.playTone(523 - bend, 5) // C5
        music.playTone(659 - bend, 5) // E5
        music.playTone(784 - bend, 5) // G5
        music.playTone(1090, 5)       // "A" vowel formant
        music.playTone(2093, 4)       // High PCM clarity
    }
}

// 32-Bit Arcade "CHA-OS!" Shout
function speakChaos() {
    for (let i = 0; i < 10; i++) {
        music.playTone(330, 5)
        music.playTone(730, 5)
        music.playTone(1090, 5)
    }
    for (let i = 0; i < 14; i++) {
        music.playTone(440, 5)
        music.playTone(570, 5)
        music.playTone(840, 5)
        music.playTone(1760, 4)
    }
}

function sfxRumble(pulses: number) {
    for (let i = 0; i < pulses; i++) {
        pins.digitalWritePin(DigitalPin.P1, 1)
        music.playTone(65, 45)
        pins.digitalWritePin(DigitalPin.P1, 0)
        basic.pause(25)
    }
}

function getCell(x: number, y: number): number {
    if (x < 0 || x > 4 || y < 0 || y > 4) return -1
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
        basic.showLeds(`
            . . # . #
            # # # . #
            # . # . #
            . . # . .
            . # # # .
            `)
    } else {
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
    let trapColor = (mainColor % 3) + 1
    bTL = mainColor
    bTR = mainColor
    bBL = mainColor
    bBR = trapColor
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
            if (v == 1) led.plotBrightness(x, y, 255)
            else if (v == 2) led.plotBrightness(x, y, 90)
            else if (v == 3) led.plotBrightness(x, y, 25)
            else if (v == 4 && (tick % 2 == 0)) led.plotBrightness(x, y, 180)
        }
    }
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
                    if (n == -1) continue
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
        sfxRumble(cleared)
        score += cleared * 20
        emeraldCharge += cleared
        if (is2P) radio.sendNumber(cleared)
        applyGravity()
        if (emeraldCharge >= 4) {
            emeraldCharge = 0
            speakChaos()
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

// 1992 Sega System 32 "SE-GA!" Boot Splash
speakSega()
basic.showString("SEGA")
basic.showString("SONIC BROS")
showMenu()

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

radio.onReceivedNumber(function (receivedNumber) {
    if (state == "PLAY" && is2P) {
        for (let i = 0; i < receivedNumber; i++) {
            dropSkull()
        }
    }
})

basic.forever(function () {
    if (state == "PLAY") {
        tick++
        let tiltX = input.acceleration(Dimension.X)
        if (tiltX < -250 && bx > 0 && getCell(bx - 1, by) == 0 && getCell(bx - 1, by + 1) == 0) {
            bx--
        } else if (tiltX > 250 && bx < 3 && getCell(bx + 2, by) == 0 && getCell(bx + 2, by + 1) == 0) {
            bx++
        }

        if (tick % 3 == 0) {
            if (by < 3 && getCell(bx, by + 2) == 0 && getCell(bx + 1, by + 2) == 0) {
                by++
            } else {
                lockBlock()
            }
        }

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
