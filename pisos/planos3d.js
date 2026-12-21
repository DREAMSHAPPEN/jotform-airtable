/* Planos 3D sencillos de los pisos (prueba 21/12/2026). Se calcan a mano sobre el plano del anuncio de Idealista.
   Coordenadas en píxeles del plano calcado (origen arriba a la izquierda); "escala" = metros por píxel (sacada de una cota del plano).
   estancias: [nombre, x1, y1, x2, y2, tipo]   tipo: dormitorio | bano | cocina | salon | paso   (nombre "" = sin etiqueta)
   huecos: tramos de pared que NO se levantan (puertas y pasos abiertos): [x1, y1, x2, y2] (horizontal o vertical)
   ventanas: tramos de pared exterior con ventana: [x1, y1, x2, y2]
   Las medidas son aproximadas. */
window.DH_PLANOS3D = {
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
