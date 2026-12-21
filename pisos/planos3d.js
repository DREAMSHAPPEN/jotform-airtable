/* Planos 3D sencillos de los pisos (prueba 21/12/2026). Se calcan a mano sobre el plano del anuncio de Idealista.
   Coordenadas en píxeles del plano calcado (origen arriba a la izquierda); "escala" = metros por píxel (sacada de una cota del plano).
   estancias: [nombre, x1, y1, x2, y2, tipo]   tipo: dormitorio | bano | cocina | salon | paso   (nombre "" = sin etiqueta)
   huecos: tramos de pared que NO se levantan (puertas y pasos abiertos): [x1, y1, x2, y2] (horizontal o vertical)
   ventanas: tramos de pared exterior con ventana: [x1, y1, x2, y2]
   Las medidas son aproximadas. */
window.DH_PLANOS3D = {
  ACU35: {
    // sin cotas: escala sacada de la cama doble (150 cm) y comprobada con los 78 m² del anuncio (plano a 1157 px de ancho)
    escala: 0.0143,
    origen: [35, 48],
    estancias: [
      ["", 35, 310, 265, 390, "paso"],
      ["Dormitorio 1", 35, 390, 205, 515, "dormitorio"],
      ["", 205, 390, 265, 515, "paso"],
      ["Pasillo", 35, 515, 835, 575, "paso"],
      ["Cocina", 265, 310, 415, 515, "cocina"],
      ["Baño", 415, 310, 560, 515, "bano"],
      ["Dormitorio 2", 560, 310, 835, 515, "dormitorio"],
      ["Dormitorio 3", 640, 48, 835, 310, "dormitorio"],
      ["Salón comedor", 835, 183, 1130, 575, "salon"]
    ],
    huecos: [
      [65, 310, 120, 310], [205, 390, 265, 390], [205, 515, 265, 515], [150, 515, 200, 515], [360, 515, 415, 515],
      [505, 515, 560, 515], [780, 515, 830, 515], [835, 250, 835, 305], [835, 515, 835, 575]
    ],
    ventanas: [[35, 400, 35, 530], [1130, 220, 1130, 330], [1130, 420, 1130, 540]]
  },
  "ALV27-3": {
    // cota 6,04 m = 414 px (plano mostrado a 805 px de alto)
    escala: 0.0146,
    origen: [45, 88],
    estancias: [
      ["Salón comedor", 45, 88, 218, 375, "salon"],
      ["", 218, 290, 272, 415, "salon"],
      ["", 128, 375, 218, 415, "salon"],
      ["Dormitorio 1", 218, 88, 440, 290, "dormitorio"],
      ["Dormitorio 2", 272, 290, 440, 460, "dormitorio"],
      ["Entrada", 45, 375, 128, 610, "paso"],
      ["Baño", 128, 415, 272, 530, "bano"],
      ["", 272, 460, 440, 530, "cocina"],
      ["Cocina", 128, 530, 440, 610, "cocina"],
      ["Dormitorio 3", 45, 610, 440, 768, "dormitorio"]
    ],
    huecos: [
      [45, 425, 45, 470], [218, 290, 218, 375], [128, 375, 218, 375], [218, 375, 218, 415],
      [218, 100, 218, 150], [60, 375, 105, 375], [128, 425, 128, 470], [272, 300, 272, 350],
      [272, 530, 440, 530], [128, 550, 128, 600], [58, 610, 105, 610]
    ],
    ventanas: [[440, 120, 440, 170], [440, 300, 440, 455], [440, 495, 440, 545], [440, 712, 440, 768]]
  },
  AM39: {
    // cota 8,01 m = 623 px (plano mostrado a 1157 px de ancho)
    escala: 0.01285,
    origen: [180, 107],
    estancias: [
      ["Dormitorio 2", 180, 107, 490, 248, "dormitorio"],
      ["Dormitorio 1", 180, 248, 490, 415, "dormitorio"],
      ["Salón", 180, 415, 490, 658, "salon"],
      ["Pasillo", 490, 107, 570, 600, "paso"],
      ["Dormitorio 3", 570, 107, 802, 262, "dormitorio"],
      ["", 570, 262, 802, 325, "paso"],
      ["Baño 1", 570, 325, 700, 440, "bano"],
      ["Baño 2", 700, 325, 802, 440, "bano"],
      ["Cocina", 570, 440, 802, 568, "cocina"]
    ],
    huecos: [
      [500, 600, 570, 600], [490, 195, 490, 245], [490, 270, 490, 320], [490, 425, 490, 480],
      [575, 262, 625, 262], [570, 262, 570, 325], [570, 340, 570, 400], [710, 325, 760, 325], [570, 445, 570, 540]
    ],
    ventanas: [[180, 185, 180, 245], [180, 265, 180, 320], [180, 425, 180, 545], [802, 262, 802, 325], [802, 405, 802, 440], [802, 460, 802, 545]]
  },
  AM58: {
    // cota 4,01 m = 217 px (plano mostrado a 805 px de alto)
    escala: 0.0186,
    origen: [60, 20],
    estancias: [
      ["Dormitorio 1", 255, 20, 405, 150, "dormitorio"],
      ["", 187, 85, 255, 150, "dormitorio"],
      ["Dormitorio 2", 240, 150, 405, 278, "dormitorio"],
      ["Dormitorio 3", 240, 278, 405, 418, "dormitorio"],
      ["Pasillo", 175, 150, 240, 418, "paso"],
      ["Baño 1", 60, 425, 180, 495, "bano"],
      ["Baño 2", 60, 495, 180, 565, "bano"],
      ["Salón cocina", 180, 418, 405, 700, "salon"]
    ],
    huecos: [
      [187, 150, 232, 150], [240, 165, 240, 210], [240, 315, 240, 365], [175, 360, 175, 400],
      [180, 418, 240, 418], [180, 430, 180, 465], [180, 520, 180, 555]
    ],
    ventanas: [[405, 45, 405, 105], [405, 178, 405, 235], [405, 310, 405, 372], [405, 520, 405, 605]]
  },
  AM6: {
    // cota 1,57 m = 116 px (zoom del plano: región 250-900 x 0-805, a 784 px de ancho)
    escala: 0.0135,
    origen: [192, 135],
    estancias: [
      ["Dormitorio 1", 192, 135, 310, 465, "dormitorio"],
      ["", 310, 135, 440, 230, "dormitorio"],
      ["Dormitorio 2", 310, 230, 500, 365, "dormitorio"],
      ["", 310, 365, 415, 465, "dormitorio"],
      ["", 415, 365, 500, 465, "paso"],
      ["Dormitorio 3", 500, 230, 658, 465, "dormitorio"],
      ["Cocina", 192, 465, 500, 600, "cocina"],
      ["Salón", 500, 465, 658, 720, "salon"],
      ["Baño 1", 325, 600, 500, 720, "bano"],
      ["Baño 2", 270, 600, 325, 820, "bano"]
    ],
    huecos: [
      [192, 545, 192, 600], [192, 465, 265, 465], [310, 230, 360, 230], [310, 365, 415, 365],
      [415, 465, 500, 465], [415, 380, 415, 450], [500, 380, 500, 450], [500, 470, 500, 600],
      [275, 600, 320, 600], [330, 600, 370, 600]
    ],
    ventanas: [[215, 135, 415, 135], [530, 230, 600, 230], [470, 720, 500, 720], [580, 720, 630, 720], [285, 820, 320, 820]]
  },
  CED91: {
    // cota 438 cm = 430 px (plano a 805 px de alto); el tendedero en diagonal no se dibuja
    escala: 0.0103,
    origen: [60, 60],
    estancias: [
      ["Salón cocina", 60, 60, 570, 370, "salon"],
      ["Baño 1", 570, 60, 775, 165, "bano"],
      ["", 570, 165, 800, 265, "paso"],
      ["Baño 2", 585, 265, 845, 370, "bano"],
      ["Dormitorio 1", 60, 370, 270, 700, "dormitorio"],
      ["Dormitorio 2", 270, 370, 475, 700, "dormitorio"],
      ["Dormitorio 3", 475, 370, 700, 715, "dormitorio"]
    ],
    huecos: [
      [570, 170, 570, 265], [585, 165, 640, 165], [600, 265, 650, 265], [180, 370, 260, 370], [285, 370, 360, 370], [490, 370, 570, 370]
    ],
    ventanas: [[215, 60, 310, 60], [465, 60, 560, 60], [660, 60, 720, 60], [160, 700, 260, 700], [360, 700, 460, 700], [580, 715, 690, 715]]
  },
  DRC48: {
    // cota 3,01 m = 323 px (zoom del plano: región 280-880 x 40-720, a 829 px de ancho)
    escala: 0.0096,
    origen: [92, 95],
    estancias: [
      ["Cocina", 92, 95, 280, 340, "cocina"],
      ["Salón", 92, 340, 535, 600, "salon"],
      ["Baño", 535, 340, 735, 600, "bano"],
      ["Dormitorio 1", 92, 600, 420, 830, "dormitorio"],
      ["Dormitorio 2", 420, 600, 740, 830, "dormitorio"]
    ],
    huecos: [[92, 340, 280, 340], [92, 495, 92, 580], [535, 500, 535, 590], [165, 600, 245, 600], [440, 600, 515, 600]],
    ventanas: [[280, 130, 280, 245], [340, 340, 410, 340], [440, 340, 500, 340], [550, 340, 630, 340], [320, 830, 410, 830], [470, 830, 560, 830]]
  },
  FC9: {
    // sin cotas: escala sacada de los 71 m² útiles del anuncio (plano a 805 px de alto)
    escala: 0.014,
    origen: [98, 102],
    estancias: [
      ["Dormitorio 1", 98, 102, 455, 285, "dormitorio"],
      ["", 455, 215, 540, 285, "dormitorio"],
      ["Dormitorio 2", 540, 102, 802, 285, "dormitorio"],
      ["", 455, 102, 540, 215, "dormitorio"],
      ["Salón cocina", 98, 285, 620, 545, "salon"],
      ["Baño 1", 620, 290, 802, 408, "bano"],
      ["Baño 2", 620, 408, 802, 528, "bano"],
      ["Dormitorio 3", 98, 545, 440, 735, "dormitorio"]
    ],
    huecos: [
      [455, 215, 455, 285], [540, 102, 540, 215], [470, 285, 525, 285], [545, 285, 600, 285],
      [620, 295, 620, 345], [620, 470, 620, 525], [495, 545, 550, 545], [375, 545, 430, 545]
    ],
    ventanas: [[98, 148, 98, 232], [98, 395, 98, 490], [98, 600, 98, 690], [802, 168, 802, 235], [802, 330, 802, 395], [802, 455, 802, 500]]
  },
  HO254: {
    // cotas 2,80+0,07+3,10+0,07+2,90 m = 676 px (plano a 805 px de alto)
    escala: 0.0132,
    origen: [57, 130],
    estancias: [
      ["Salón cocina", 57, 130, 520, 415, "salon"],
      ["Baño 1", 520, 130, 733, 272, "bano"],
      ["", 520, 272, 580, 415, "paso"],
      ["Baño 2", 580, 272, 733, 415, "bano"],
      ["Dormitorio 1", 57, 415, 270, 700, "dormitorio"],
      ["Dormitorio 2", 270, 415, 510, 700, "dormitorio"],
      ["Dormitorio 3", 510, 415, 733, 700, "dormitorio"]
    ],
    huecos: [
      [57, 340, 57, 400], [520, 280, 520, 330], [525, 272, 575, 272], [580, 340, 580, 400],
      [80, 415, 130, 415], [410, 415, 460, 415], [520, 415, 570, 415]
    ],
    ventanas: [[270, 130, 355, 130], [405, 130, 495, 130], [555, 130, 640, 130], [75, 700, 160, 700], [300, 700, 390, 700], [545, 700, 630, 700], [733, 340, 733, 400]]
  },
  M71A: {
    // escala gráfica 4 m = 242 px (plano a 805 px de alto)
    escala: 0.0165,
    origen: [140, 55],
    estancias: [
      ["Dormitorio", 205, 55, 395, 240, "dormitorio"],
      ["", 275, 240, 395, 268, "dormitorio"],
      ["Distribuidor", 205, 240, 275, 360, "paso"],
      ["Baño", 275, 268, 395, 360, "bano"],
      ["Salón cocina", 140, 360, 400, 585, "salon"]
    ],
    huecos: [[205, 240, 262, 240], [275, 240, 395, 240], [205, 248, 205, 290], [275, 300, 275, 350], [215, 360, 265, 360]],
    ventanas: [[250, 55, 340, 55], [165, 585, 375, 585]]
  },
  M72A: {
    // escala gráfica 4 m = 242 px (plano a 805 px de alto)
    escala: 0.0165,
    origen: [140, 55],
    estancias: [
      ["Dormitorio", 205, 55, 395, 240, "dormitorio"],
      ["", 275, 240, 395, 268, "dormitorio"],
      ["Distribuidor", 205, 240, 275, 360, "paso"],
      ["Baño", 275, 268, 395, 360, "bano"],
      ["Salón cocina", 140, 360, 400, 585, "salon"]
    ],
    huecos: [[205, 240, 262, 240], [275, 240, 395, 240], [205, 248, 205, 290], [275, 300, 275, 350], [215, 360, 265, 360]],
    ventanas: [[250, 55, 340, 55], [165, 585, 375, 585]]
  },
  MA41D: {
    // escala gráfica 5 m = 373 px (plano a 1157 px de ancho)
    escala: 0.0135,
    origen: [50, 55],
    estancias: [
      ["Habitación 1", 50, 55, 295, 262, "dormitorio"],
      ["Habitación 2", 50, 262, 295, 420, "dormitorio"],
      ["", 295, 345, 365, 420, "dormitorio"],
      ["Salón", 295, 55, 515, 262, "salon"],
      ["", 295, 262, 600, 345, "salon"],
      ["Baño 1", 515, 55, 592, 262, "bano"],
      ["Baño 2", 592, 55, 665, 262, "bano"],
      ["Habitación 3", 665, 55, 878, 220, "dormitorio"],
      ["Comedor", 665, 220, 878, 425, "salon"],
      ["", 600, 262, 665, 425, "salon"],
      ["Terraza", 878, 55, 1020, 425, "paso"]
    ],
    huecos: [
      [295, 208, 295, 262], [295, 345, 295, 420], [295, 270, 295, 335], [295, 262, 515, 262],
      [540, 262, 585, 262], [615, 262, 660, 262], [680, 220, 735, 220], [665, 262, 665, 425], [600, 262, 600, 345],
      [385, 345, 445, 345]
    ],
    ventanas: [[50, 130, 50, 240], [50, 280, 50, 410], [878, 100, 878, 185], [878, 300, 878, 385]]
  },
  MA41I: {
    // escala gráfica 5 m = 340 px (plano a 1157 px de ancho)
    escala: 0.0147,
    origen: [32, 155],
    estancias: [
      ["Habitación 1", 32, 155, 340, 312, "dormitorio"],
      ["Habitación 2", 32, 312, 340, 520, "dormitorio"],
      ["Salón", 340, 232, 530, 520, "salon"],
      ["", 530, 232, 620, 325, "salon"],
      ["Cocina", 620, 155, 920, 290, "cocina"],
      ["", 620, 290, 690, 325, "cocina"],
      ["Baño 1", 530, 325, 610, 520, "bano"],
      ["Baño 2", 610, 325, 690, 520, "bano"],
      ["Habitación 3", 690, 290, 920, 520, "dormitorio"],
      ["Terraza", 920, 155, 1070, 520, "paso"]
    ],
    huecos: [
      [385, 232, 455, 232], [340, 262, 340, 312], [340, 312, 340, 365], [530, 232, 530, 325], [620, 232, 620, 290],
      [620, 290, 620, 325], [620, 290, 690, 290], [560, 325, 605, 325], [640, 325, 685, 325], [695, 290, 740, 290]
    ],
    ventanas: [[32, 165, 32, 300], [32, 320, 32, 440], [920, 190, 920, 270], [920, 390, 920, 470]]
  },
  MA42D: {
    // escala gráfica 5 m = 371 px (plano a 1157 px de ancho)
    escala: 0.0135,
    origen: [188, 100],
    estancias: [
      ["Salón", 188, 100, 540, 302, "salon"],
      ["", 540, 100, 795, 168, "paso"],
      ["Cocina", 540, 168, 680, 378, "cocina"],
      ["Baño", 680, 168, 795, 300, "bano"],
      ["Habitación 1", 795, 100, 1015, 305, "dormitorio"],
      ["Habitación 2", 188, 302, 470, 450, "dormitorio"],
      ["Recibidor", 470, 302, 540, 460, "paso"],
      ["", 680, 300, 795, 450, "paso"],
      ["Habitación 3", 795, 305, 1015, 450, "dormitorio"]
    ],
    huecos: [
      [540, 100, 540, 168], [795, 105, 795, 165], [685, 168, 730, 168], [470, 305, 470, 360], [470, 302, 540, 302],
      [540, 310, 540, 378], [480, 460, 535, 460], [680, 320, 680, 375], [795, 320, 795, 375]
    ],
    ventanas: [[188, 170, 188, 230], [188, 345, 188, 410]]
  },
  MH21: {
    // cota 425 cm = 322 px (plano a 805 px de alto)
    escala: 0.0132,
    origen: [30, 38],
    estancias: [
      ["Pasillo", 215, 38, 305, 300, "paso"],
      ["Baño", 305, 38, 525, 135, "bano"],
      ["Dormitorio 1", 305, 135, 525, 300, "dormitorio"],
      ["Salón", 203, 300, 525, 545, "salon"],
      ["", 203, 545, 305, 625, "salon"],
      ["Dormitorio 2", 305, 545, 525, 775, "dormitorio"],
      ["", 203, 625, 305, 775, "dormitorio"],
      ["Cocina", 30, 535, 203, 775, "cocina"]
    ],
    huecos: [
      [225, 38, 280, 38], [305, 85, 305, 130], [305, 185, 305, 245], [215, 300, 305, 300], [203, 545, 305, 545],
      [305, 555, 305, 615], [305, 625, 305, 775], [203, 548, 203, 610]
    ],
    ventanas: [[525, 160, 525, 280], [525, 320, 525, 520], [525, 560, 525, 760]]
  },
  ML11: {
    // sin cotas: escala sacada de los 75 m² útiles del anuncio (plano a 805 px de alto)
    escala: 0.0138,
    origen: [45, 20],
    estancias: [
      ["Dormitorio 3", 45, 20, 220, 312, "dormitorio"],
      ["", 220, 218, 380, 312, "dormitorio"],
      ["Dormitorio 2", 220, 20, 440, 218, "dormitorio"],
      ["", 440, 118, 510, 218, "dormitorio"],
      ["", 380, 218, 510, 312, "dormitorio"],
      ["Dormitorio 1", 510, 118, 685, 312, "dormitorio"],
      ["", 440, 20, 685, 118, "dormitorio"],
      ["Salón comedor y cocina", 45, 312, 685, 480, "salon"],
      ["", 280, 480, 685, 530, "salon"],
      ["", 280, 530, 510, 640, "salon"],
      ["", 45, 480, 130, 570, "salon"],
      ["Baño 1", 130, 480, 280, 640, "bano"],
      ["Baño 2", 45, 570, 165, 785, "bano"]
    ],
    huecos: [
      [220, 218, 220, 312], [440, 118, 440, 218], [380, 218, 440, 218], [440, 218, 510, 218], [510, 118, 685, 118],
      [305, 312, 375, 312], [390, 312, 455, 312], [615, 312, 680, 312],
      [280, 480, 685, 480], [280, 530, 510, 530], [45, 480, 130, 480], [130, 500, 130, 630], [50, 570, 120, 570]
    ],
    ventanas: [[95, 20, 205, 20], [235, 20, 290, 20], [455, 20, 595, 20], [195, 640, 260, 640], [345, 640, 405, 640], [520, 530, 590, 530], [165, 685, 165, 750]]
  },
  NAR58: {
    // cotas 350+400 cm = 649 px (plano a 1157 px de ancho)
    escala: 0.0115,
    origen: [140, 95],
    estancias: [
      ["Dormitorio 1", 140, 95, 445, 298, "dormitorio"],
      ["Dormitorio 2", 140, 298, 445, 498, "dormitorio"],
      ["Dormitorio 3", 140, 498, 445, 700, "dormitorio"],
      ["Salón comedor", 445, 95, 775, 335, "salon"],
      ["Pasillo", 445, 335, 570, 700, "paso"],
      ["Cocina", 570, 335, 775, 550, "cocina"],
      ["Baño", 570, 550, 775, 700, "bano"]
    ],
    huecos: [
      [445, 215, 445, 290], [445, 415, 445, 490], [445, 510, 445, 585], [445, 335, 570, 335],
      [570, 420, 570, 500], [570, 565, 570, 640], [460, 700, 555, 700]
    ],
    ventanas: [[140, 200, 140, 280], [140, 320, 140, 395], [140, 515, 140, 585], [775, 185, 775, 265], [775, 430, 775, 515], [775, 605, 775, 680]]
  },
  PB5: {
    // cota 389 cm = 435 px (plano a 1157 px de ancho)
    escala: 0.0089,
    origen: [22, 28],
    estancias: [
      ["Salón comedor", 330, 28, 768, 430, "salon"],
      ["Cocina", 505, 430, 768, 695, "cocina"],
      ["Dormitorio 1", 22, 150, 345, 430, "dormitorio"],
      ["", 22, 430, 115, 610, "dormitorio"],
      ["", 22, 610, 320, 710, "dormitorio"],
      ["Baño 1", 115, 430, 320, 610, "bano"],
      ["Baño 2", 330, 430, 505, 695, "bano"],
      ["Dormitorio 2", 768, 28, 1115, 330, "dormitorio"],
      ["Dormitorio 3", 768, 330, 1115, 695, "dormitorio"]
    ],
    huecos: [
      [505, 430, 768, 430], [22, 430, 115, 430], [22, 610, 115, 610], [345, 340, 345, 420], [115, 450, 115, 520],
      [360, 430, 435, 430], [768, 35, 768, 120], [768, 345, 768, 435], [330, 40, 330, 125]
    ],
    ventanas: [[385, 695, 445, 695], [545, 695, 630, 695], [778, 695, 862, 695], [1115, 595, 1115, 690], [160, 710, 300, 710]]
  },
  PD324: {
    // sin cotas: escala sacada de los 75 m² útiles del anuncio (plano a 805 px de alto)
    escala: 0.014,
    origen: [57, 77],
    estancias: [
      ["Dormitorio 1", 57, 77, 455, 240, "dormitorio"],
      ["", 57, 240, 385, 268, "dormitorio"],
      ["Dormitorio 3", 455, 77, 797, 240, "dormitorio"],
      ["Dormitorio 2", 57, 268, 385, 460, "dormitorio"],
      ["", 385, 340, 465, 460, "dormitorio"],
      ["Pasillo", 385, 240, 550, 340, "paso"],
      ["", 465, 340, 550, 420, "paso"],
      ["Baño 1", 550, 240, 797, 330, "bano"],
      ["Baño 2", 550, 330, 797, 420, "bano"],
      ["Salón cocina", 465, 420, 797, 755, "salon"]
    ],
    huecos: [
      [57, 240, 385, 240], [385, 340, 385, 460], [465, 340, 550, 340], [395, 240, 450, 240], [470, 240, 525, 240],
      [385, 275, 385, 335], [550, 250, 550, 295], [550, 340, 550, 385], [465, 420, 550, 420], [470, 755, 535, 755]
    ],
    ventanas: [[57, 125, 57, 225], [57, 310, 57, 385], [797, 125, 797, 205], [797, 465, 797, 530], [797, 590, 797, 690]]
  },
  SJ58: {
    // cota 3,32 m = 290 px (plano a 805 px de alto); la pared de arriba va en diagonal y aquí se simplifica recta
    escala: 0.0114,
    origen: [85, 90],
    estancias: [
      ["Dormitorio 1", 85, 118, 375, 295, "dormitorio"],
      ["Dormitorio 2", 85, 295, 295, 545, "dormitorio"],
      ["Dormitorio 3", 85, 545, 375, 730, "dormitorio"],
      ["Pasillo", 295, 295, 400, 545, "paso"],
      ["Salón cocina", 400, 90, 708, 405, "salon"],
      ["", 400, 405, 478, 545, "paso"],
      ["Baño", 478, 405, 678, 500, "bano"]
    ],
    huecos: [
      [300, 295, 370, 295], [295, 360, 295, 425], [300, 545, 370, 545], [400, 360, 400, 425], [400, 430, 400, 540],
      [400, 405, 478, 405], [478, 440, 478, 500], [405, 545, 470, 545]
    ],
    ventanas: [[85, 195, 85, 280], [85, 375, 85, 460], [85, 590, 85, 675], [708, 165, 708, 235]]
  },
  LP11: {
    // plano de Idealista mostrado a 805 px de alto; cota 3,18 m = 275 px
    escala: 0.0116,
    origen: [68, 20],
    estancias: [
      ["Baño 1", 68, 20, 190, 155, "bano"],
      ["Baño 2", 190, 20, 322, 155, "bano"],
      ["Cocina", 68, 155, 322, 400, "cocina"],
      ["Salón", 68, 400, 322, 615, "salon"],
      ["Dormitorio 3", 322, 20, 610, 280, "dormitorio"],
      ["Dormitorio 2", 322, 280, 610, 523, "dormitorio"],
      ["Dormitorio 1", 322, 523, 610, 762, "dormitorio"]
    ],
    huecos: [
      [220, 615, 295, 615],   // puerta de entrada
      [80, 155, 140, 155],    // puerta baño 1
      [195, 155, 255, 155],   // puerta baño 2
      [68, 400, 322, 400],    // cocina abierta al salón
      [322, 210, 322, 275],   // puerta dormitorio 3
      [322, 305, 322, 375],   // puerta dormitorio 2
      [322, 530, 322, 595]    // puerta dormitorio 1
    ],
    ventanas: [
      [68, 75, 68, 120],
      [68, 270, 68, 350],
      [68, 500, 68, 560],
      [610, 130, 610, 215],
      [610, 368, 610, 450],
      [610, 672, 610, 760]
    ]
  },
  SR7: {
    // plano de Idealista mostrado a 805 px de alto; cota 3,20 m = 336 px
    escala: 0.0096,
    origen: [120, 93],
    estancias: [
      ["Armario", 228, 118, 345, 355, "paso"],
      ["Dormitorio 1", 345, 118, 585, 355, "dormitorio"],
      ["Dormitorio 2", 585, 118, 808, 452, "dormitorio"],
      ["Recibidor", 228, 355, 585, 452, "paso"],
      ["Salón cocina", 137, 452, 470, 713, "salon"],
      ["Dormitorio 3", 470, 452, 808, 713, "dormitorio"]
    ],
    huecos: [
      [228, 360, 228, 440],   // puerta de entrada
      [232, 355, 305, 355],   // puerta armario
      [455, 355, 555, 355],   // puerta dormitorio 1
      [585, 365, 585, 445],   // puerta dormitorio 2
      [293, 452, 453, 452],   // recibidor abierto al salón
      [490, 452, 570, 452]    // puerta dormitorio 3
    ],
    ventanas: [
      [280, 118, 333, 118],
      [368, 118, 460, 118],
      [600, 118, 693, 118],
      [272, 713, 365, 713],
      [505, 713, 600, 713]
    ]
  },
  AC66: {
    // plano de Idealista mostrado a 1157 px de ancho; cota del pasillo 140 cm = 255 px
    escala: 0.0055,
    origen: [50, 50],
    estancias: [
      ["Dormitorio 1", 50, 50, 700, 470, "dormitorio"],
      ["Entrada", 700, 50, 1085, 235, "paso"],
      ["", 700, 235, 890, 470, "paso"],
      ["Pasillo", 890, 235, 1085, 810, "paso"],
      ["Baño 1", 490, 470, 890, 810, "bano"],
      ["Cocina", 470, 810, 1085, 1200, "cocina"],
      ["Salón comedor", 470, 1200, 1085, 1840, "salon"],
      ["Baño 2", 50, 1350, 470, 1655, "bano"],
      ["", 50, 1655, 470, 1840, "dormitorio"],
      ["Dormitorio 2", 50, 1840, 645, 2580, "dormitorio"],
      ["Dormitorio 3", 645, 1840, 1085, 2580, "dormitorio"]
    ],
    huecos: [
      [895, 50, 1065, 50],     // puerta de entrada
      [700, 65, 700, 225],     // puerta dormitorio 1
      [700, 235, 890, 235],    // entrada abierta al paso del armario
      [890, 235, 890, 470],    // armario abierto al pasillo
      [890, 500, 890, 655],    // puerta baño 1
      [890, 810, 1085, 810],   // pasillo abierto a la cocina
      [470, 1200, 1085, 1200], // cocina abierta al salón
      [195, 1655, 335, 1655],  // puerta baño 2
      [185, 1840, 345, 1840],  // vestidor abierto al dormitorio 2
      [475, 1840, 635, 1840],  // puerta dormitorio 2
      [710, 1840, 870, 1840]   // puerta dormitorio 3
    ],
    ventanas: [
      [245, 470, 410, 470],    // dormitorio 1
      [490, 535, 490, 700],    // baño 1
      [470, 875, 470, 1005],   // cocina
      [470, 1140, 470, 1310],  // cocina / salón
      [285, 1350, 450, 1350],  // baño 2
      [235, 2580, 480, 2580],  // dormitorio 2
      [820, 2580, 1075, 2580]  // dormitorio 3
    ]
  }
};
