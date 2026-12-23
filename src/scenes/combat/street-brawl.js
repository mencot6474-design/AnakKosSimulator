// ============================================================================
// Module: src/scenes/combat/street-brawl.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import { brawl3DStage } from './brawl-3d-stage.js';

export function initStreetBrawl(G) {
  // Register hoisted shared functions on G
  G._setStreetHeat = _setStreetHeat;
  G.handleStreetMap2DNpcClick = handleStreetMap2DNpcClick;
  G.tickNyopet = tickNyopet;
  G.tickStreetBrawl = tickStreetBrawl;

    const STREET_BRAWL_ASSETS = {"hero":[{"index":0,"w":210,"h":440,"anchorX":96.0,"botY":437,"bytes":12838,"greenHalo":0,"dataUrl":"./game-assets/images/img_46e9776056f361.webp"},{"index":1,"w":269,"h":439,"anchorX":103.0,"botY":436,"bytes":12322,"greenHalo":0,"dataUrl":"./game-assets/images/img_9854a45ff18119.webp"},{"index":2,"w":315,"h":432,"anchorX":95.0,"botY":429,"bytes":12550,"greenHalo":0,"dataUrl":"./game-assets/images/img_f67e3b412524ef.webp"},{"index":3,"w":182,"h":434,"anchorX":90.0,"botY":431,"bytes":13170,"greenHalo":0,"dataUrl":"./game-assets/images/img_faea847a5077e3.webp"}],"enemy":[{"index":0,"w":246,"h":429,"anchorX":127.0,"botY":426,"bytes":14600,"greenHalo":0,"dataUrl":"./game-assets/images/img_10845fd3ad155c.webp"},{"index":1,"w":339,"h":422,"anchorX":197.0,"botY":419,"bytes":14338,"greenHalo":0,"dataUrl":"./game-assets/images/img_a5c1ec5de55e84.webp"},{"index":2,"w":220,"h":430,"anchorX":126.0,"botY":427,"bytes":15652,"greenHalo":0,"dataUrl":"./game-assets/images/img_be5ac0384b7921.webp"},{"index":3,"w":377,"h":122,"anchorX":176.0,"botY":119,"bytes":10146,"greenHalo":0,"dataUrl":"./game-assets/images/img_a3b32a1bb8533e.webp"}],"bg":{"w":1344,"h":756,"bytes":231316,"dataUrl":"./game-assets/images/img_218843d4d81b2e.webp"},"heroWalk":[{"index":0,"w":209,"h":439,"anchorX":96.0,"botY":436,"bytes":12842,"greenHalo":0,"dataUrl":"./game-assets/images/img_f8eec10f90dd00.webp"},{"index":1,"w":167,"h":438,"anchorX":75.0,"botY":435,"bytes":12496,"greenHalo":0,"dataUrl":"./game-assets/images/img_66359653598061.webp"},{"index":2,"w":169,"h":440,"anchorX":80.0,"botY":437,"bytes":11568,"greenHalo":0,"dataUrl":"./game-assets/images/img_937c47d88738fb.webp"},{"index":3,"w":216,"h":434,"anchorX":117.0,"botY":431,"bytes":12546,"greenHalo":0,"dataUrl":"./game-assets/images/img_5fc1767833640f.webp"}],"enemyWalk":[{"index":0,"w":240,"h":420,"anchorX":124.0,"botY":417,"bytes":14134,"greenHalo":0,"dataUrl":"./game-assets/images/img_4bb4132492563c.webp"},{"index":1,"w":159,"h":425,"anchorX":93.0,"botY":422,"bytes":12706,"greenHalo":0,"dataUrl":"./game-assets/images/img_e64f6f5e597ee1.webp"},{"index":2,"w":236,"h":428,"anchorX":123.0,"botY":424,"bytes":13630,"greenHalo":0,"dataUrl":"./game-assets/images/img_1e4cec42b30ff1.webp"},{"index":3,"w":215,"h":429,"anchorX":91.0,"botY":426,"bytes":13608,"greenHalo":0,"dataUrl":"./game-assets/images/img_a65760f4dc760f.webp"}],"rightHook":[{"index":0,"w":177,"h":375,"anchorX":74.0,"botY":374,"bytes":11556,"gapBelow":0,"dataUrl":"./game-assets/images/img_fafd837986d259.webp"},{"index":1,"w":218,"h":356,"anchorX":106.0,"botY":355,"bytes":13548,"gapBelow":0,"dataUrl":"./game-assets/images/img_c44a2082988981.webp"},{"index":2,"w":272,"h":335,"anchorX":79.0,"botY":334,"bytes":12668,"gapBelow":0,"dataUrl":"./game-assets/images/img_e157994a2a646b.webp"},{"index":3,"w":198,"h":337,"anchorX":93.0,"botY":336,"bytes":12976,"gapBelow":0,"dataUrl":"./game-assets/images/img_b7cce599e94238.webp"},{"index":4,"w":242,"h":341,"anchorX":89.0,"botY":340,"bytes":13964,"gapBelow":0,"dataUrl":"./game-assets/images/img_9c840a0be8f97a.webp"},{"index":5,"w":202,"h":354,"anchorX":79.0,"botY":353,"bytes":12572,"gapBelow":0,"dataUrl":"./game-assets/images/img_bea718ff07db96.webp"},{"index":6,"w":177,"h":371,"anchorX":72.0,"botY":370,"bytes":11572,"gapBelow":0,"dataUrl":"./game-assets/images/img_aa026a14a44b91.webp"},{"index":7,"w":177,"h":375,"anchorX":74.0,"botY":374,"bytes":11598,"gapBelow":0,"dataUrl":"./game-assets/images/img_f99b892f53506e.webp"}],"mmaKick":[{"index":0,"w":218,"h":372,"anchorX":91.0,"botY":371,"bytes":13280,"gapBelow":0,"dataUrl":"./game-assets/images/img_2fa24af39d4195.webp"},{"index":1,"w":238,"h":369,"anchorX":83.0,"botY":368,"bytes":13800,"gapBelow":0,"dataUrl":"./game-assets/images/img_05420899fe51ea.webp"},{"index":2,"w":207,"h":372,"anchorX":108.0,"botY":371,"bytes":12780,"gapBelow":0,"dataUrl":"./game-assets/images/img_c680674fbdb79f.webp"},{"index":3,"w":262,"h":358,"anchorX":161.0,"botY":357,"bytes":12380,"gapBelow":0,"dataUrl":"./game-assets/images/img_781a0e7e0ad536.webp"},{"index":4,"w":298,"h":313,"anchorX":161.0,"botY":312,"bytes":11232,"gapBelow":0,"dataUrl":"./game-assets/images/img_9a1adb7a3f1a6b.webp"},{"index":5,"w":236,"h":253,"anchorX":172.0,"botY":252,"bytes":11804,"gapBelow":0,"dataUrl":"./game-assets/images/img_277a25bced1995.webp"},{"index":6,"w":168,"h":341,"anchorX":90.0,"botY":340,"bytes":10970,"gapBelow":0,"dataUrl":"./game-assets/images/img_9d44c056edf9bf.webp"},{"index":7,"w":203,"h":368,"anchorX":103.0,"botY":367,"bytes":11704,"gapBelow":0,"dataUrl":"./game-assets/images/img_3c20327913b7a7.webp"},{"index":8,"w":218,"h":372,"anchorX":91.0,"botY":371,"bytes":13280,"gapBelow":0,"dataUrl":"./game-assets/images/img_2fa24af39d4195.webp"}],"rightHookMeta":{"impactIdx":2,"dur":0.38,"cd":0.4,"scale":1.025,"srcDuration":1.1},"mmaKickMeta":{"impactIdx":4,"dur":0.52,"cd":0.55,"scale":1.025,"srcDuration":1.6667},"wargaEnemy":{"idle":[{"w":158,"h":353,"anchorX":68.0,"botY":352,"gapBelow":0,"bytes":10012,"dataUrl":"./game-assets/images/img_3cb03f34773c77.webp","index":0},{"w":158,"h":353,"anchorX":69.0,"botY":352,"gapBelow":0,"bytes":10096,"dataUrl":"./game-assets/images/img_57055f38238a45.webp","index":1},{"w":158,"h":355,"anchorX":70.0,"botY":354,"gapBelow":0,"bytes":10090,"dataUrl":"./game-assets/images/img_8c347c8db3b06d.webp","index":2},{"w":158,"h":354,"anchorX":69.0,"botY":353,"gapBelow":0,"bytes":9998,"dataUrl":"./game-assets/images/img_a1158b1964a623.webp","index":3}],"walk":[{"index":0,"w":87,"h":372,"anchorX":35.0,"botY":371,"gapBelow":0,"bytes":8212,"dataUrl":"./game-assets/images/img_4de4759bc7f7af.webp"},{"index":1,"w":134,"h":370,"anchorX":49.0,"botY":369,"gapBelow":0,"bytes":10472,"dataUrl":"./game-assets/images/img_d7a2c89b5000a6.webp"},{"index":2,"w":194,"h":363,"anchorX":75.0,"botY":362,"gapBelow":0,"bytes":11498,"dataUrl":"./game-assets/images/img_39e452df76af62.webp"},{"index":3,"w":218,"h":360,"anchorX":96.0,"botY":359,"gapBelow":0,"bytes":12016,"dataUrl":"./game-assets/images/img_ed18ef6fc5ef37.webp"},{"index":4,"w":214,"h":361,"anchorX":110.0,"botY":360,"gapBelow":0,"bytes":11824,"dataUrl":"./game-assets/images/img_312bb2bdf15d50.webp"},{"index":5,"w":176,"h":364,"anchorX":97.0,"botY":363,"gapBelow":0,"bytes":10312,"dataUrl":"./game-assets/images/img_a4f5851a5e730d.webp"},{"index":6,"w":120,"h":369,"anchorX":64.0,"botY":368,"gapBelow":0,"bytes":8984,"dataUrl":"./game-assets/images/img_2fceb7191b80db.webp"},{"index":7,"w":88,"h":371,"anchorX":35.0,"botY":370,"gapBelow":0,"bytes":7952,"dataUrl":"./game-assets/images/img_9a72172c34a231.webp"},{"index":8,"w":137,"h":369,"anchorX":46.0,"botY":368,"gapBelow":0,"bytes":10740,"dataUrl":"./game-assets/images/img_72763bc5d8385f.webp"},{"index":9,"w":188,"h":364,"anchorX":67.0,"botY":363,"gapBelow":0,"bytes":11546,"dataUrl":"./game-assets/images/img_30430426244a43.webp"},{"index":10,"w":209,"h":360,"anchorX":89.0,"botY":359,"gapBelow":0,"bytes":11884,"dataUrl":"./game-assets/images/img_7a0238ce9a9273.webp"},{"index":11,"w":208,"h":362,"anchorX":107.0,"botY":361,"gapBelow":0,"bytes":11498,"dataUrl":"./game-assets/images/img_de6eb504ad953c.webp"},{"index":12,"w":175,"h":365,"anchorX":98.0,"botY":364,"gapBelow":0,"bytes":10820,"dataUrl":"./game-assets/images/img_da894adcec313a.webp"},{"index":13,"w":124,"h":370,"anchorX":69.0,"botY":369,"gapBelow":0,"bytes":9272,"dataUrl":"./game-assets/images/img_6bd79d9eeafc92.webp"}],"punch":[{"w":150,"h":348,"anchorX":40.0,"botY":347,"gapBelow":0,"bytes":10992,"dataUrl":"./game-assets/images/img_694110ce13d152.webp","index":0},{"w":159,"h":338,"anchorX":39.0,"botY":337,"gapBelow":0,"bytes":11034,"dataUrl":"./game-assets/images/img_7d148d37fd92ec.webp","index":1},{"w":154,"h":338,"anchorX":46.0,"botY":337,"gapBelow":0,"bytes":10244,"dataUrl":"./game-assets/images/img_8019a6b2679634.webp","index":2},{"w":200,"h":339,"anchorX":42.0,"botY":338,"gapBelow":0,"bytes":10580,"dataUrl":"./game-assets/images/img_0a8cbcdf069f26.webp","index":3},{"w":184,"h":339,"anchorX":43.0,"botY":338,"gapBelow":0,"bytes":10410,"dataUrl":"./game-assets/images/img_2620a2a1bc327b.webp","index":4},{"w":187,"h":344,"anchorX":46.0,"botY":343,"gapBelow":0,"bytes":11028,"dataUrl":"./game-assets/images/img_b603d683b17917.webp","index":5},{"w":160,"h":347,"anchorX":44.0,"botY":346,"gapBelow":0,"bytes":10960,"dataUrl":"./game-assets/images/img_eee7eabeb95e25.webp","index":6},{"w":150,"h":348,"anchorX":40.0,"botY":347,"gapBelow":0,"bytes":10990,"dataUrl":"./game-assets/images/img_ba86a934d864e1.webp","index":7}],"kick":[{"w":203,"h":350,"anchorX":85.0,"botY":349,"gapBelow":0,"bytes":11160,"dataUrl":"./game-assets/images/img_9e06d390a94488.webp","index":0},{"w":216,"h":348,"anchorX":77.0,"botY":347,"gapBelow":0,"bytes":11560,"dataUrl":"./game-assets/images/img_249dc68829a8fc.webp","index":1},{"w":191,"h":348,"anchorX":102.0,"botY":347,"gapBelow":0,"bytes":11206,"dataUrl":"./game-assets/images/img_e199bd4464ba67.webp","index":2},{"w":236,"h":347,"anchorX":137.0,"botY":346,"gapBelow":0,"bytes":11240,"dataUrl":"./game-assets/images/img_ee124e87e8cc9f.webp","index":3},{"w":276,"h":305,"anchorX":137.0,"botY":304,"gapBelow":0,"bytes":9976,"dataUrl":"./game-assets/images/img_697b35e6764b92.webp","index":4},{"w":211,"h":250,"anchorX":149.0,"botY":249,"gapBelow":0,"bytes":9594,"dataUrl":"./game-assets/images/img_2db733c4afecae.webp","index":5},{"w":153,"h":323,"anchorX":78.0,"botY":322,"gapBelow":0,"bytes":9028,"dataUrl":"./game-assets/images/img_8629736a77d8fc.webp","index":6},{"w":190,"h":346,"anchorX":97.0,"botY":345,"gapBelow":0,"bytes":9682,"dataUrl":"./game-assets/images/img_fb4b827e30ba29.webp","index":7},{"w":203,"h":350,"anchorX":85.0,"botY":349,"gapBelow":0,"bytes":11144,"dataUrl":"./game-assets/images/img_bfc47edf68d406.webp","index":8}],"punchMeta":{"impactIdx":3,"dur":0.42,"scale":1.0,"srcDuration":1.0},"kickMeta":{"impactIdx":4,"dur":0.56,"scale":1.0,"srcDuration":1.6667},"scale":1.0},"karyawanEnemy":{"idle":[{"w":171,"h":359,"anchorX":74.0,"botY":358,"gapBelow":0,"bytes":10874,"dataUrl":"./game-assets/images/img_5f85ed0ddfa60a.webp","index":0},{"w":171,"h":360,"anchorX":75.0,"botY":359,"gapBelow":0,"bytes":10702,"dataUrl":"./game-assets/images/img_1d1fb234d0f05b.webp","index":1},{"w":171,"h":361,"anchorX":76.0,"botY":360,"gapBelow":0,"bytes":10758,"dataUrl":"./game-assets/images/img_c731841ddf2ca9.webp","index":2},{"w":171,"h":360,"anchorX":75.0,"botY":359,"gapBelow":0,"bytes":10756,"dataUrl":"./game-assets/images/img_902458abcf4059.webp","index":3}],"walk":[{"index":0,"w":87,"h":378,"anchorX":34.0,"botY":377,"gapBelow":0,"bytes":8278,"dataUrl":"./game-assets/images/img_0b2c9ce07a8111.webp"},{"index":1,"w":139,"h":375,"anchorX":52.0,"botY":374,"gapBelow":0,"bytes":10560,"dataUrl":"./game-assets/images/img_d0674712442ff7.webp"},{"index":2,"w":205,"h":368,"anchorX":81.0,"botY":367,"gapBelow":0,"bytes":12036,"dataUrl":"./game-assets/images/img_1e6b4f7d5e198e.webp"},{"index":3,"w":233,"h":365,"anchorX":105.0,"botY":364,"gapBelow":0,"bytes":12530,"dataUrl":"./game-assets/images/img_a8c2d0ac60504e.webp"},{"index":4,"w":227,"h":366,"anchorX":119.0,"botY":365,"gapBelow":0,"bytes":12372,"dataUrl":"./game-assets/images/img_f1d8ed133f68e8.webp"},{"index":5,"w":186,"h":370,"anchorX":104.0,"botY":369,"gapBelow":0,"bytes":10628,"dataUrl":"./game-assets/images/img_a2c888607d64b0.webp"},{"index":6,"w":127,"h":375,"anchorX":70.0,"botY":374,"gapBelow":0,"bytes":9084,"dataUrl":"./game-assets/images/img_7c3e71bddd4715.webp"},{"index":7,"w":87,"h":377,"anchorX":33.0,"botY":376,"gapBelow":0,"bytes":8326,"dataUrl":"./game-assets/images/img_8616f661977c31.webp"},{"index":8,"w":144,"h":374,"anchorX":50.0,"botY":373,"gapBelow":0,"bytes":10904,"dataUrl":"./game-assets/images/img_1c8be823e883aa.webp"},{"index":9,"w":200,"h":369,"anchorX":73.0,"botY":368,"gapBelow":0,"bytes":12138,"dataUrl":"./game-assets/images/img_ae43a7c3220398.webp"},{"index":10,"w":225,"h":365,"anchorX":99.0,"botY":364,"gapBelow":0,"bytes":12242,"dataUrl":"./game-assets/images/img_d53cbb1c8cc2a0.webp"},{"index":11,"w":221,"h":367,"anchorX":116.0,"botY":366,"gapBelow":0,"bytes":12168,"dataUrl":"./game-assets/images/img_99c4c2cd1138a1.webp"},{"index":12,"w":183,"h":371,"anchorX":104.0,"botY":370,"gapBelow":0,"bytes":11412,"dataUrl":"./game-assets/images/img_657c1d736f9d2b.webp"},{"index":13,"w":131,"h":376,"anchorX":75.0,"botY":375,"gapBelow":0,"bytes":9656,"dataUrl":"./game-assets/images/img_76704ce3ed8299.webp"}],"punch":[{"w":151,"h":351,"anchorX":60.0,"botY":350,"gapBelow":0,"bytes":10908,"dataUrl":"./game-assets/images/img_e09f1d1f273510.webp","index":0},{"w":158,"h":349,"anchorX":65.0,"botY":348,"gapBelow":0,"bytes":11606,"dataUrl":"./game-assets/images/img_74d6798af4ab54.webp","index":1},{"w":219,"h":347,"anchorX":74.0,"botY":346,"gapBelow":0,"bytes":11680,"dataUrl":"./game-assets/images/img_25e3742fd9bf72.webp","index":2},{"w":252,"h":347,"anchorX":71.0,"botY":346,"gapBelow":0,"bytes":11860,"dataUrl":"./game-assets/images/img_6c1bae9dbf8306.webp","index":3},{"w":240,"h":349,"anchorX":71.0,"botY":348,"gapBelow":0,"bytes":11636,"dataUrl":"./game-assets/images/img_b35eb5295d9c70.webp","index":4},{"w":191,"h":352,"anchorX":69.0,"botY":351,"gapBelow":0,"bytes":11950,"dataUrl":"./game-assets/images/img_7c54522b188ff6.webp","index":5},{"w":157,"h":353,"anchorX":64.0,"botY":352,"gapBelow":0,"bytes":11206,"dataUrl":"./game-assets/images/img_658c89e2920e98.webp","index":6},{"w":151,"h":351,"anchorX":60.0,"botY":350,"gapBelow":0,"bytes":10908,"dataUrl":"./game-assets/images/img_cbb19582eead38.webp","index":7}],"kick":[{"w":213,"h":357,"anchorX":93.0,"botY":356,"gapBelow":0,"bytes":11862,"dataUrl":"./game-assets/images/img_aabf0ccb3f21c2.webp","index":0},{"w":231,"h":355,"anchorX":85.0,"botY":354,"gapBelow":0,"bytes":12468,"dataUrl":"./game-assets/images/img_53dd600a4a577e.webp","index":1},{"w":204,"h":355,"anchorX":112.0,"botY":354,"gapBelow":0,"bytes":11834,"dataUrl":"./game-assets/images/img_fddbc5a2431b01.webp","index":2},{"w":238,"h":361,"anchorX":135.0,"botY":360,"gapBelow":0,"bytes":11994,"dataUrl":"./game-assets/images/img_fbc251cb37cc1e.webp","index":3},{"w":283,"h":321,"anchorX":136.0,"botY":320,"gapBelow":0,"bytes":10852,"dataUrl":"./game-assets/images/img_29e12b5fc7761d.webp","index":4},{"w":217,"h":260,"anchorX":150.0,"botY":259,"gapBelow":0,"bytes":9744,"dataUrl":"./game-assets/images/img_05d418d66577b7.webp","index":5},{"w":161,"h":330,"anchorX":79.0,"botY":329,"gapBelow":0,"bytes":9598,"dataUrl":"./game-assets/images/img_b804faf60186d1.webp","index":6},{"w":202,"h":352,"anchorX":107.0,"botY":351,"gapBelow":0,"bytes":10696,"dataUrl":"./game-assets/images/img_d818873e7e03dd.webp","index":7},{"w":213,"h":357,"anchorX":93.0,"botY":356,"gapBelow":0,"bytes":11872,"dataUrl":"./game-assets/images/img_d9354274543f2e.webp","index":8}],"punchMeta":{"impactIdx":3,"dur":0.4,"scale":1.0,"srcDuration":0.8667},"kickMeta":{"impactIdx":4,"dur":0.54,"scale":1.0,"srcDuration":1.6667},"scale":1.0},"pemulungEnemy":{"idle":[{"w":175,"h":355,"anchorX":75.0,"botY":354,"gapBelow":0,"bytes":11736,"dataUrl":"./game-assets/images/img_8b2ae434430ba4.webp","index":0},{"w":175,"h":356,"anchorX":76.0,"botY":355,"gapBelow":0,"bytes":11566,"dataUrl":"./game-assets/images/img_9f17f61ca895a5.webp","index":1},{"w":175,"h":357,"anchorX":77.0,"botY":356,"gapBelow":0,"bytes":11984,"dataUrl":"./game-assets/images/img_33bf25ec0f4869.webp","index":2},{"w":175,"h":356,"anchorX":76.0,"botY":355,"gapBelow":0,"bytes":11608,"dataUrl":"./game-assets/images/img_003478fd5a54a7.webp","index":3}],"walk":[{"index":0,"w":111,"h":378,"anchorX":56.0,"botY":377,"gapBelow":0,"bytes":9640,"dataUrl":"./game-assets/images/img_32db1e6ed7d733.webp"},{"index":1,"w":105,"h":377,"anchorX":42.0,"botY":376,"gapBelow":0,"bytes":9236,"dataUrl":"./game-assets/images/img_c73f17b9e4c490.webp"},{"index":2,"w":164,"h":375,"anchorX":64.0,"botY":374,"gapBelow":0,"bytes":11552,"dataUrl":"./game-assets/images/img_3268ab72279a08.webp"},{"index":3,"w":205,"h":370,"anchorX":86.0,"botY":369,"gapBelow":0,"bytes":12306,"dataUrl":"./game-assets/images/img_bd952fc659abb6.webp"},{"index":4,"w":217,"h":369,"anchorX":106.0,"botY":368,"gapBelow":0,"bytes":13130,"dataUrl":"./game-assets/images/img_f492479f433516.webp"},{"index":5,"w":199,"h":371,"anchorX":108.0,"botY":370,"gapBelow":0,"bytes":12728,"dataUrl":"./game-assets/images/img_8ddfa8bae86024.webp"},{"index":6,"w":172,"h":373,"anchorX":87.0,"botY":372,"gapBelow":0,"bytes":11428,"dataUrl":"./game-assets/images/img_33a6c8bc6d0aa7.webp"},{"index":7,"w":130,"h":376,"anchorX":55.0,"botY":375,"gapBelow":0,"bytes":10166,"dataUrl":"./game-assets/images/img_cfce82125ea07c.webp"},{"index":8,"w":109,"h":377,"anchorX":41.0,"botY":376,"gapBelow":0,"bytes":9684,"dataUrl":"./game-assets/images/img_f0abe653b9fc0b.webp"},{"index":9,"w":177,"h":376,"anchorX":59.0,"botY":375,"gapBelow":0,"bytes":11874,"dataUrl":"./game-assets/images/img_36937b218ef69b.webp"},{"index":10,"w":206,"h":370,"anchorX":81.0,"botY":369,"gapBelow":0,"bytes":12414,"dataUrl":"./game-assets/images/img_0e923dbb8573e9.webp"},{"index":11,"w":209,"h":370,"anchorX":99.0,"botY":369,"gapBelow":0,"bytes":12772,"dataUrl":"./game-assets/images/img_115d777138baf2.webp"},{"index":12,"w":193,"h":371,"anchorX":101.0,"botY":370,"gapBelow":0,"bytes":12306,"dataUrl":"./game-assets/images/img_32c6875fc7ccf8.webp"},{"index":13,"w":165,"h":374,"anchorX":85.0,"botY":373,"gapBelow":0,"bytes":11514,"dataUrl":"./game-assets/images/img_4c9e86d3a0f61b.webp"}],"punch":[{"w":158,"h":344,"anchorX":63.0,"botY":343,"gapBelow":0,"bytes":11624,"dataUrl":"./game-assets/images/img_f48972f9ffeb87.webp","index":0},{"w":156,"h":342,"anchorX":66.0,"botY":341,"gapBelow":0,"bytes":12140,"dataUrl":"./game-assets/images/img_cbde4614e4448d.webp","index":1},{"w":215,"h":342,"anchorX":71.0,"botY":341,"gapBelow":0,"bytes":11860,"dataUrl":"./game-assets/images/img_8a30ededd59d46.webp","index":2},{"w":244,"h":342,"anchorX":68.0,"botY":341,"gapBelow":0,"bytes":11624,"dataUrl":"./game-assets/images/img_073cf222c01e77.webp","index":3},{"w":234,"h":343,"anchorX":68.0,"botY":342,"gapBelow":0,"bytes":11564,"dataUrl":"./game-assets/images/img_2eba04a37dcb79.webp","index":4},{"w":186,"h":345,"anchorX":67.0,"botY":344,"gapBelow":0,"bytes":12254,"dataUrl":"./game-assets/images/img_b05dfe3fd82907.webp","index":5},{"w":155,"h":346,"anchorX":66.0,"botY":345,"gapBelow":0,"bytes":12252,"dataUrl":"./game-assets/images/img_3eccbd9123c76f.webp","index":6},{"w":158,"h":344,"anchorX":63.0,"botY":343,"gapBelow":0,"bytes":11620,"dataUrl":"./game-assets/images/img_9529be57296682.webp","index":7}],"kick":[{"w":214,"h":351,"anchorX":92.0,"botY":350,"gapBelow":0,"bytes":12448,"dataUrl":"./game-assets/images/img_b3f9e1cc89f7dd.webp","index":0},{"w":233,"h":351,"anchorX":83.0,"botY":350,"gapBelow":0,"bytes":13136,"dataUrl":"./game-assets/images/img_e2ddade21794c0.webp","index":1},{"w":202,"h":354,"anchorX":108.0,"botY":353,"gapBelow":0,"bytes":12412,"dataUrl":"./game-assets/images/img_208563555051bb.webp","index":2},{"w":243,"h":359,"anchorX":138.0,"botY":358,"gapBelow":0,"bytes":12200,"dataUrl":"./game-assets/images/img_f51e8354338fc3.webp","index":3},{"w":280,"h":313,"anchorX":138.0,"botY":312,"gapBelow":0,"bytes":10168,"dataUrl":"./game-assets/images/img_36f67097d3ac4a.webp","index":4},{"w":218,"h":252,"anchorX":153.0,"botY":251,"gapBelow":0,"bytes":11050,"dataUrl":"./game-assets/images/img_9f2c6c5f362b3f.webp","index":5},{"w":164,"h":322,"anchorX":83.0,"botY":321,"gapBelow":0,"bytes":10070,"dataUrl":"./game-assets/images/img_7c7b397ae1abb0.webp","index":6},{"w":201,"h":348,"anchorX":103.0,"botY":347,"gapBelow":0,"bytes":11474,"dataUrl":"./game-assets/images/img_a2375a8ec425cf.webp","index":7},{"w":214,"h":351,"anchorX":92.0,"botY":350,"gapBelow":0,"bytes":12472,"dataUrl":"./game-assets/images/img_dc3ba98a7399e2.webp","index":8}],"punchMeta":{"impactIdx":3,"dur":0.4,"scale":1.0,"srcDuration":0.8667},"kickMeta":{"impactIdx":4,"dur":0.54,"scale":1.0,"srcDuration":1.6667},"scale":1.0}}; G.STREET_BRAWL_ASSETS = STREET_BRAWL_ASSETS;

    const NPC_INTERACT_CONFIG = {
      warga:    { id: 'warga',    label: 'Warga Lokal', safe: false, pickMin: 8000,  pickMax: 18000, sweetWidth: 0.24, speed: 0.72, brawlLoot: 15000, enemyHp: 95,  enemyDmg: 10 },
      karyawan: { id: 'karyawan', label: 'Karyawan',    safe: false, pickMin: 25000, pickMax: 45000, sweetWidth: 0.14, speed: 1.05, brawlLoot: 30000, enemyHp: 115, enemyDmg: 13 },
      pemulung: { id: 'pemulung', label: 'Pemulung',    safe: false, pickMin: 3000,  pickMax: 7000,  sweetWidth: 0.30, speed: 0.62, brawlLoot: 12000, enemyHp: 85,  enemyDmg: 9 }
    };

    const streetCrimeState = {
      heat: 0,                  // 0..3 (hook for Tahap 2 Hansip/wanted!)
      cooldowns: {},            // { warga: sec, karyawan: sec, pemulung: sec }
      selectedNpcId: null,
      bubbleText: '',
      bubbleKind: 'friendly',   // 'friendly' | 'alert'
      bubbleNpcId: null,
      bubbleTimer: 0
    }; G.streetCrimeState = streetCrimeState;

    const nyopetState = {
      open: false,
      npcId: null,
      phase: 'aim',             // 'aim' | 'success' | 'fail'
      needlePos: 0,             // 0..1
      needleDir: 1,
      sweetStart: 0.38,
      sweetWidth: 0.24,
      speed: 0.75
    }; G.nyopetState = nyopetState;

    const brawlState = {
      open: false,
      finished: false,
      enemyId: 'warga',
      enemyLabel: 'Warga Lokal',
      enemyLoot: 15000,
      time: 0,
      hitstop: 0,
      slowMo: 1,
      shake: 0,
      combo: 0,
      keys: { left: false, right: false, guard: false },
      hero: { x: 260, vx: 0, facing: 1, hp: 100, maxHp: 100, state: 'stance', timer: 0, atkDur: 0.38, atkFrame: 0, walkIdx: 0, walkTimer: 0, flash: 0, cdAtk: 0, cdDash: 0, hitDealt: false },
      enemy: { x: 860, vx: 0, facing: -1, hp: 100, maxHp: 100, state: 'stance', timer: 0, walkIdx: 0, walkTimer: 0, flash: 0, cdAtk: 0, telegraph: 0, hitDealt: false },
      particles: [],
      floats: [],
      ghosts: [],
      slashes: [],
      imgs: { hero: [], enemy: [], heroWalk: [], enemyWalk: [], rightHook: [], mmaKick: [], heroIdle: null, heroWalkOutdoor: [], wargaEnemy: { idle: [], walk: [], punch: [], kick: [] }, karyawanEnemy: { idle: [], walk: [], punch: [], kick: [] }, pemulungEnemy: { idle: [], walk: [], punch: [], kick: [] }, bg: null, loaded: false }
    }; G.brawlState = brawlState;

    function _preloadSingleEnemy(enemyId) {
      const key = enemyId === 'warga' ? 'wargaEnemy' : (enemyId === 'karyawan' ? 'karyawanEnemy' : (enemyId === 'pemulung' ? 'pemulungEnemy' : null));
      if (!key) return;
      const ce = STREET_BRAWL_ASSETS[key];
      const bucket = brawlState.imgs[key];
      if (!ce || !bucket || bucket._loading || (bucket.punch && bucket.punch.length > 0)) return;
      bucket._loading = true;
      const ld = (u) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = u; });
      const cIdle = Array.isArray(ce.idle) ? ce.idle : [];
      const cWalk = Array.isArray(ce.walk) ? ce.walk : [];
      const cPunch = Array.isArray(ce.punch) ? ce.punch : [];
      const cKick = Array.isArray(ce.kick) ? ce.kick : [];
      Promise.all([
        ...cIdle.map((o) => ld(o.dataUrl)),
        ...cWalk.map((o) => ld(o.dataUrl)),
        ...cPunch.map((o) => ld(o.dataUrl)),
        ...cKick.map((o) => ld(o.dataUrl))
      ]).then((cres) => {
        let coff = 0;
        bucket.idle = cres.slice(coff, coff + cIdle.length); coff += cIdle.length;
        bucket.walk = cres.slice(coff, coff + cWalk.length); coff += cWalk.length;
        bucket.punch = cres.slice(coff, coff + cPunch.length); coff += cPunch.length;
        bucket.kick = cres.slice(coff, coff + cKick.length);
      });
    }

    function _preloadBrawlAssets() {
      if (brawlState.imgs.loaded) return;
      const ld = (u) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = u; });
      const rhArr = Array.isArray(STREET_BRAWL_ASSETS.rightHook) ? STREET_BRAWL_ASSETS.rightHook : [];
      const mkArr = Array.isArray(STREET_BRAWL_ASSETS.mmaKick) ? STREET_BRAWL_ASSETS.mmaKick : [];
      const idleUri = (typeof G.SM2D_RASTER_ASSETS !== 'undefined' && G.SM2D_RASTER_ASSETS.udinIdle) ? G.SM2D_RASTER_ASSETS.udinIdle : '';
      const walkOutdoorArr = (typeof G.SM2D_RASTER_ASSETS !== 'undefined' && Array.isArray(G.SM2D_RASTER_ASSETS.walk)) ? G.SM2D_RASTER_ASSETS.walk : [];
      Promise.all([
        ld(STREET_BRAWL_ASSETS.bg.dataUrl),
        ...STREET_BRAWL_ASSETS.hero.map((o) => ld(o.dataUrl)),
        ...STREET_BRAWL_ASSETS.enemy.map((o) => ld(o.dataUrl)),
        ...STREET_BRAWL_ASSETS.heroWalk.map((o) => ld(o.dataUrl)),
        ...STREET_BRAWL_ASSETS.enemyWalk.map((o) => ld(o.dataUrl)),
        ...rhArr.map((o) => ld(o.dataUrl)),
        ...mkArr.map((o) => ld(o.dataUrl)),
        idleUri ? ld(idleUri) : Promise.resolve(null),
        ...walkOutdoorArr.map((o) => ld(typeof o === 'string' ? o : (o && o.uri ? o.uri : '')))
      ]).then((res) => {
        let off = 0;
        brawlState.imgs.bg = res[off++];
        brawlState.imgs.hero = res.slice(off, off + 4); off += 4;
        brawlState.imgs.enemy = res.slice(off, off + 4); off += 4;
        brawlState.imgs.heroWalk = res.slice(off, off + 4); off += 4;
        brawlState.imgs.enemyWalk = res.slice(off, off + 4); off += 4;
        brawlState.imgs.rightHook = res.slice(off, off + rhArr.length); off += rhArr.length;
        brawlState.imgs.mmaKick = res.slice(off, off + mkArr.length); off += mkArr.length;
        brawlState.imgs.heroIdle = res[off++] || null;
        brawlState.imgs.heroWalkOutdoor = res.slice(off, off + walkOutdoorArr.length); off += walkOutdoorArr.length;
        brawlState.imgs._udinOrigHeroIdle = brawlState.imgs.heroIdle;
        brawlState.imgs._udinOrigHeroWalk = brawlState.imgs.heroWalkOutdoor;
        brawlState.imgs._udinOrigRightHook = brawlState.imgs.rightHook;
        brawlState.imgs._udinOrigMmaKick = brawlState.imgs.mmaKick;
        STREET_BRAWL_ASSETS._udinOrigRightHook = STREET_BRAWL_ASSETS.rightHook;
        STREET_BRAWL_ASSETS._udinOrigMmaKick = STREET_BRAWL_ASSETS.mmaKick;
        STREET_BRAWL_ASSETS._udinOrigRightHookMeta = STREET_BRAWL_ASSETS.rightHookMeta;
        STREET_BRAWL_ASSETS._udinOrigMmaKickMeta = STREET_BRAWL_ASSETS.mmaKickMeta;
        brawlState.imgs.loaded = true;
        if (typeof window._applySm2dCharacterSprites === 'function') window._applySm2dCharacterSprites(window.V189_SELECTED_CHAR || 'bang_udin');
      });
      const V189_SAWIT_BRAWL_ASSETS = {"rightHook": [{"index": 0, "w": 100, "h": 256, "anchorX": 50.0, "botY": 254, "dataUrl": "./game-assets/images/img_7e7792323c4db2.webp"}, {"index": 1, "w": 94, "h": 268, "anchorX": 47.0, "botY": 268, "dataUrl": "./game-assets/images/img_7dfe9bbccab085.webp"}, {"index": 2, "w": 132, "h": 259, "anchorX": 66.0, "botY": 259, "dataUrl": "./game-assets/images/img_9149b6fb52e318.webp"}, {"index": 3, "w": 137, "h": 248, "anchorX": 68.5, "botY": 246, "dataUrl": "./game-assets/images/img_776d6d0664b85b.webp"}, {"index": 4, "w": 155, "h": 344, "anchorX": 77.5, "botY": 344, "dataUrl": "./game-assets/images/img_659a57436c9336.webp"}, {"index": 5, "w": 157, "h": 358, "anchorX": 78.5, "botY": 358, "dataUrl": "./game-assets/images/img_9178ce2b367aa6.webp"}, {"index": 6, "w": 166, "h": 358, "anchorX": 83.0, "botY": 358, "dataUrl": "./game-assets/images/img_1ffa0614090f1b.webp"}, {"index": 7, "w": 176, "h": 349, "anchorX": 88.0, "botY": 349, "dataUrl": "./game-assets/images/img_792077600dd6ff.webp"}, {"index": 8, "w": 172, "h": 284, "anchorX": 86.0, "botY": 284, "dataUrl": "./game-assets/images/img_f1abb06f7692a1.webp"}, {"index": 9, "w": 172, "h": 201, "anchorX": 86.0, "botY": 200, "dataUrl": "./game-assets/images/img_cf2c6aa494d0f0.webp"}, {"index": 10, "w": 188, "h": 119, "anchorX": 94.0, "botY": 108, "dataUrl": "./game-assets/images/img_5de0f19f100140.webp"}, {"index": 11, "w": 199, "h": 114, "anchorX": 99.5, "botY": 103, "dataUrl": "./game-assets/images/img_33d6c239ce5a97.webp"}, {"index": 12, "w": 194, "h": 112, "anchorX": 97.0, "botY": 102, "dataUrl": "./game-assets/images/img_e14e0cc8d59c18.webp"}, {"index": 13, "w": 187, "h": 122, "anchorX": 93.5, "botY": 112, "dataUrl": "./game-assets/images/img_9b37039170594d.webp"}, {"index": 14, "w": 202, "h": 170, "anchorX": 101.0, "botY": 170, "dataUrl": "./game-assets/images/img_c672b21c7b33e9.webp"}, {"index": 15, "w": 234, "h": 211, "anchorX": 117.0, "botY": 210, "dataUrl": "./game-assets/images/img_cd743b2f067fd3.webp"}], "mmaKick": [{"index": 0, "w": 186, "h": 272, "anchorX": 93.0, "botY": 272, "dataUrl": "./game-assets/images/img_de94d4cbae17b4.webp"}, {"index": 1, "w": 142, "h": 272, "anchorX": 71.0, "botY": 272, "dataUrl": "./game-assets/images/img_d2a51ce7f1f4e0.webp"}, {"index": 2, "w": 188, "h": 272, "anchorX": 94.0, "botY": 272, "dataUrl": "./game-assets/images/img_2e79ff36d405b9.webp"}, {"index": 3, "w": 141, "h": 272, "anchorX": 70.5, "botY": 272, "dataUrl": "./game-assets/images/img_58ad774417100b.webp"}, {"index": 4, "w": 177, "h": 272, "anchorX": 88.5, "botY": 272, "dataUrl": "./game-assets/images/img_30cab44e01ba67.webp"}, {"index": 5, "w": 160, "h": 272, "anchorX": 80.0, "botY": 272, "dataUrl": "./game-assets/images/img_b3ea1958cc93ec.webp"}, {"index": 6, "w": 154, "h": 272, "anchorX": 77.0, "botY": 272, "dataUrl": "./game-assets/images/img_24a17940f4e858.webp"}, {"index": 7, "w": 173, "h": 272, "anchorX": 86.5, "botY": 272, "dataUrl": "./game-assets/images/img_90249576554245.webp"}, {"index": 8, "w": 177, "h": 272, "anchorX": 88.5, "botY": 272, "dataUrl": "./game-assets/images/img_da944197924ec0.webp"}, {"index": 9, "w": 160, "h": 272, "anchorX": 80.0, "botY": 272, "dataUrl": "./game-assets/images/img_3d5b4d4b6a698c.webp"}, {"index": 10, "w": 154, "h": 272, "anchorX": 77.0, "botY": 272, "dataUrl": "./game-assets/images/img_4b464ff2a55b35.webp"}, {"index": 11, "w": 173, "h": 272, "anchorX": 86.5, "botY": 272, "dataUrl": "./game-assets/images/img_6f7ab3f1334411.webp"}, {"index": 12, "w": 145, "h": 272, "anchorX": 72.5, "botY": 272, "dataUrl": "./game-assets/images/img_f72abf35e2d1d6.webp"}, {"index": 13, "w": 183, "h": 272, "anchorX": 91.5, "botY": 272, "dataUrl": "./game-assets/images/img_f79acd24f0fa57.webp"}, {"index": 14, "w": 144, "h": 272, "anchorX": 72.0, "botY": 272, "dataUrl": "./game-assets/images/img_49fe3fa4b7e1f8.webp"}, {"index": 15, "w": 186, "h": 272, "anchorX": 93.0, "botY": 272, "dataUrl": "./game-assets/images/img_1327a53f718e3b.webp"}]};
      Promise.all([
        ...V189_SAWIT_BRAWL_ASSETS.rightHook.map((o) => ld(o.dataUrl)),
        ...V189_SAWIT_BRAWL_ASSETS.mmaKick.map((o) => ld(o.dataUrl))
      ]).then((sRes) => {
        const fkLen = V189_SAWIT_BRAWL_ASSETS.rightHook.length;
        brawlState.imgs._sawitRightHook = sRes.slice(0, fkLen);
        brawlState.imgs._sawitMmaKick = sRes.slice(fkLen);
        STREET_BRAWL_ASSETS._sawitRightHook = V189_SAWIT_BRAWL_ASSETS.rightHook;
        STREET_BRAWL_ASSETS._sawitMmaKick = V189_SAWIT_BRAWL_ASSETS.mmaKick;
        if (typeof window._applySm2dCharacterSprites === 'function') window._applySm2dCharacterSprites(window.V189_SELECTED_CHAR || 'bang_udin');
      });
      const V202_OWI_BRAWL_ASSETS = {"rightHook": [{"index": 0, "w": 92, "h": 260, "anchorX": 46.0, "botY": 257, "dataUrl": "./game-assets/images/img_ae70e49453d215.webp"}, {"index": 1, "w": 92, "h": 248, "anchorX": 46.0, "botY": 264, "dataUrl": "./game-assets/images/img_669b3e78750e1c.webp"}, {"index": 2, "w": 156, "h": 247, "anchorX": 78.0, "botY": 262, "dataUrl": "./game-assets/images/img_d675da28420689.webp"}, {"index": 3, "w": 140, "h": 251, "anchorX": 70.0, "botY": 247, "dataUrl": "./game-assets/images/img_c789f105ad1931.webp"}, {"index": 4, "w": 156, "h": 284, "anchorX": 78.0, "botY": 300, "dataUrl": "./game-assets/images/img_c8c5e021f384e4.webp"}, {"index": 5, "w": 160, "h": 235, "anchorX": 80.0, "botY": 251, "dataUrl": "./game-assets/images/img_0a720b9edd3edf.webp"}, {"index": 6, "w": 150, "h": 223, "anchorX": 75.0, "botY": 239, "dataUrl": "./game-assets/images/img_9a65967aea7ede.webp"}, {"index": 7, "w": 184, "h": 250, "anchorX": 92.0, "botY": 266, "dataUrl": "./game-assets/images/img_eb081453a80c2b.webp"}, {"index": 8, "w": 158, "h": 259, "anchorX": 79.0, "botY": 275, "dataUrl": "./game-assets/images/img_b8f598b21657d4.webp"}, {"index": 9, "w": 162, "h": 202, "anchorX": 81.0, "botY": 199, "dataUrl": "./game-assets/images/img_1744d554376d85.webp"}, {"index": 10, "w": 174, "h": 135, "anchorX": 87.0, "botY": 124, "dataUrl": "./game-assets/images/img_50a12bf1fefbed.webp"}, {"index": 11, "w": 188, "h": 126, "anchorX": 94.0, "botY": 111, "dataUrl": "./game-assets/images/img_7743d6f6a36db9.webp"}, {"index": 12, "w": 183, "h": 124, "anchorX": 91.5, "botY": 111, "dataUrl": "./game-assets/images/img_78f0830d5cfda8.webp"}, {"index": 13, "w": 176, "h": 129, "anchorX": 88.0, "botY": 122, "dataUrl": "./game-assets/images/img_182525cf08773c.webp"}, {"index": 14, "w": 192, "h": 182, "anchorX": 96.0, "botY": 180, "dataUrl": "./game-assets/images/img_09651d3cbd82c8.webp"}, {"index": 15, "w": 226, "h": 218, "anchorX": 113.0, "botY": 215, "dataUrl": "./game-assets/images/img_c5c36326627a6b.webp"}], "mmaKick": [{"index": 0, "w": 204, "h": 230, "anchorX": 102.0, "botY": 246, "dataUrl": "./game-assets/images/img_c4ee7ecc229513.webp"}, {"index": 1, "w": 136, "h": 230, "anchorX": 68.0, "botY": 246, "dataUrl": "./game-assets/images/img_bbda4534ee0af4.webp"}, {"index": 2, "w": 198, "h": 230, "anchorX": 99.0, "botY": 246, "dataUrl": "./game-assets/images/img_363c5e98be691a.webp"}, {"index": 3, "w": 153, "h": 230, "anchorX": 76.5, "botY": 246, "dataUrl": "./game-assets/images/img_5ad6b7222ac04b.webp"}, {"index": 4, "w": 180, "h": 230, "anchorX": 90.0, "botY": 246, "dataUrl": "./game-assets/images/img_22b36a0b020296.webp"}, {"index": 5, "w": 136, "h": 230, "anchorX": 68.0, "botY": 246, "dataUrl": "./game-assets/images/img_ca8da80c286eac.webp"}, {"index": 6, "w": 198, "h": 230, "anchorX": 99.0, "botY": 246, "dataUrl": "./game-assets/images/img_fdbdd5c9d8c1f2.webp"}, {"index": 7, "w": 153, "h": 230, "anchorX": 76.5, "botY": 246, "dataUrl": "./game-assets/images/img_3377b19a1772a2.webp"}, {"index": 8, "w": 180, "h": 230, "anchorX": 90.0, "botY": 246, "dataUrl": "./game-assets/images/img_d3aa152a1fbe1e.webp"}, {"index": 9, "w": 166, "h": 230, "anchorX": 83.0, "botY": 246, "dataUrl": "./game-assets/images/img_288a495d835757.webp"}, {"index": 10, "w": 148, "h": 230, "anchorX": 74.0, "botY": 246, "dataUrl": "./game-assets/images/img_f8489819182736.webp"}, {"index": 11, "w": 181, "h": 230, "anchorX": 90.5, "botY": 246, "dataUrl": "./game-assets/images/img_eba37fda187c36.webp"}, {"index": 12, "w": 142, "h": 230, "anchorX": 71.0, "botY": 246, "dataUrl": "./game-assets/images/img_172d00a3ed2ef3.webp"}, {"index": 13, "w": 194, "h": 230, "anchorX": 97.0, "botY": 246, "dataUrl": "./game-assets/images/img_c0d5417daf45c9.webp"}, {"index": 14, "w": 142, "h": 230, "anchorX": 71.0, "botY": 246, "dataUrl": "./game-assets/images/img_a7dc390c1b3f78.webp"}, {"index": 15, "w": 202, "h": 230, "anchorX": 101.0, "botY": 246, "dataUrl": "./game-assets/images/img_4a67faab94e3cf.webp"}]};
      Promise.all([
        ...V202_OWI_BRAWL_ASSETS.rightHook.map((o) => ld(o.dataUrl)),
        ...V202_OWI_BRAWL_ASSETS.mmaKick.map((o) => ld(o.dataUrl))
      ]).then((oRes) => {
        const fkLen = V202_OWI_BRAWL_ASSETS.rightHook.length;
        brawlState.imgs._owiRightHook = oRes.slice(0, fkLen);
        brawlState.imgs._owiMmaKick = oRes.slice(fkLen);
        STREET_BRAWL_ASSETS._owiRightHook = V202_OWI_BRAWL_ASSETS.rightHook;
        STREET_BRAWL_ASSETS._owiMmaKick = V202_OWI_BRAWL_ASSETS.mmaKick;
        if (typeof window._applySm2dCharacterSprites === 'function') window._applySm2dCharacterSprites(window.V189_SELECTED_CHAR || 'bang_udin');
      });
      const _preloadCustomEnemy = (assetKey, imgKey) => {
        const ce = STREET_BRAWL_ASSETS[assetKey];
        if (!ce || !brawlState.imgs[imgKey]) return;
        const cIdle = Array.isArray(ce.idle) ? ce.idle : [];
        const cWalk = Array.isArray(ce.walk) ? ce.walk : [];
        const cPunch = Array.isArray(ce.punch) ? ce.punch : [];
        const cKick = Array.isArray(ce.kick) ? ce.kick : [];
        Promise.all([
          ...cIdle.map((o) => ld(o.dataUrl)),
          ...cWalk.map((o) => ld(o.dataUrl)),
          ...cPunch.map((o) => ld(o.dataUrl)),
          ...cKick.map((o) => ld(o.dataUrl))
        ]).then((cres) => {
          let coff = 0;
          brawlState.imgs[imgKey].idle = cres.slice(coff, coff + cIdle.length); coff += cIdle.length;
          brawlState.imgs[imgKey].walk = cres.slice(coff, coff + cWalk.length); coff += cWalk.length;
          brawlState.imgs[imgKey].punch = cres.slice(coff, coff + cPunch.length); coff += cPunch.length;
          brawlState.imgs[imgKey].kick = cres.slice(coff, coff + cKick.length); coff += cKick.length;
        });
      };
      _preloadCustomEnemy('wargaEnemy', 'wargaEnemy');
      _preloadCustomEnemy('karyawanEnemy', 'karyawanEnemy');
      _preloadCustomEnemy('pemulungEnemy', 'pemulungEnemy');
    }

    function _getActiveZoneNpcs() {
      if (G.v17IsNightCurfew()) return [];
      const z = G.streetMap2DState.currentZone;
      const list = [];
      if (G.streetMap2DState.warga) {
        list.push({ id: 'warga', x: G.streetMap2DState.warga.x, zone: z, hBase: 88, cfg: NPC_INTERACT_CONFIG.warga });
      }
      if (!G.v17IsDuskThinning() && Array.isArray(G.streetMap2DState.extraPeds)) {
        for (let i = 0; i < G.streetMap2DState.extraPeds.length; i++) {
          const p = G.streetMap2DState.extraPeds[i];
          if (p.zone !== z) continue;
          let id = null;
          if (p.key === 'npcKaryawanWalk') id = 'karyawan';
          else if (p.key === 'npcPemulungWalk') id = 'pemulung';
          if (id && NPC_INTERACT_CONFIG[id]) {
            list.push({ id, x: p.x, zone: p.zone, hBase: p.hBase || 90, cfg: NPC_INTERACT_CONFIG[id] });
          }
        }
      }
      return list;
    }

    function _setStreetHeat(val) {
      streetCrimeState.heat = Math.max(0, Math.min(3, Math.round(val)));
      const pill = document.getElementById('sm2d-heat-pill');
      const txt = document.getElementById('sm2d-heat-text');
      const h = streetCrimeState.heat;
      if (pill) {
        pill.className = h >= 3 ? 'is-hot' : (h >= 1 ? 'is-warm' : '');
      }
      if (txt) {
        txt.textContent = h === 0 ? 'Aman' : (h === 1 ? 'Waspada 1/3' : (h === 2 ? 'Dicari 2/3' : 'Panas 3/3'));
      }
      for (let i = 1; i <= 3; i++) {
        const d = document.getElementById('sm2d-hd-' + i);
        if (!d) continue;
        d.className = 'sm2d-heat-dot' + (i <= h ? (' on-' + h) : '');
      }
    }

    function _showNpcBubble(npcId, text, kind = 'friendly', dur = 2.0) {
      streetCrimeState.bubbleNpcId = npcId;
      streetCrimeState.bubbleText = text;
      streetCrimeState.bubbleKind = kind;
      streetCrimeState.bubbleTimer = dur;
    }

    function handleStreetMap2DNpcClick(clickWorldX, clientY) {
      if (nyopetState.open || brawlState.open) return true;
      const H = window.innerHeight || 720;
      const groundH = Math.max(115, Math.min(180, H * 0.22));
      const sidewalkLineY = H - groundH + 14;
      // Ignore clicks way above the sidewalk or deep on the lower road
      if (clientY < sidewalkLineY - 170 || clientY > sidewalkLineY + 70) return false;

      const npcs = _getActiveZoneNpcs();
      let best = null, bestD = 54;
      for (let i = 0; i < npcs.length; i++) {
        const d = Math.abs(npcs[i].x - clickWorldX);
        if (d < bestD) { bestD = d; best = npcs[i]; }
      }
      if (!best) return false;

      // Safe NPC safeguard
      if (best.cfg.safe) {
        _showNpcBubble(best.id, best.cfg.bubble || 'Permisi, dek!', 'friendly', 2.2);
        G.playTone(540, 0.06, 'sine', 0.04);
        if (typeof G.showToast === 'function') G.showToast('Warga ini tidak bisa diganggu.');
        return true;
      }

      if (G.streetMap2DState.mode === 'bike') return false;
      streetCrimeState.selectedNpcId = best.id;
      G.streetMap2DState.facing = best.x >= G.streetMap2DState.worldX ? 1 : -1;
      G.playTone(460, 0.05, 'triangle', 0.04);
      return true;
    }

    function _syncStreetCrimeOverlays(dt) {
      // Tick cooldowns & speech bubble timer
      Object.keys(streetCrimeState.cooldowns).forEach((k) => {
        if (streetCrimeState.cooldowns[k] > 0) streetCrimeState.cooldowns[k] = Math.max(0, streetCrimeState.cooldowns[k] - dt);
      });
      if (streetCrimeState.bubbleTimer > 0) {
        streetCrimeState.bubbleTimer = Math.max(0, streetCrimeState.bubbleTimer - dt);
      }
      // Fase 3: Active Patrol Interception for Heat 2 (28s) and Heat 3 (14s) while outdoors
      if (streetCrimeState.heat >= 2 && G.streetMap2DState.open && !G.streetWorld.shopOpen && !nyopetState.open && !brawlState.open && !G.sim.paused) {
        if (!Number.isFinite(streetCrimeState.patrolTimer) || streetCrimeState.patrolTimer <= 0) {
          streetCrimeState.patrolTimer = streetCrimeState.heat >= 3 ? 14.0 : 28.0;
        }
        streetCrimeState.patrolTimer = Math.max(0, streetCrimeState.patrolTimer - dt);
        const heatTxt = document.getElementById('sm2d-heat-text');
        if (heatTxt) {
          const secLeft = Math.ceil(streetCrimeState.patrolTimer);
          heatTxt.textContent = (streetCrimeState.heat >= 3 ? 'Panas 3/3' : 'Dicari 2/3') + ' · Patroli ' + secLeft + 'd';
        }
        if (streetCrimeState.patrolTimer <= 0) {
          streetCrimeState.patrolTimer = 0;
          if (typeof window.triggerPolsekPatrolStop === 'function') window.triggerPolsekPatrolStop();
        }
      } else if (streetCrimeState.heat < 2) {
        streetCrimeState.patrolTimer = 0;
      }

      const pillEl = document.getElementById('sm2d-npc-pill');
      const bubEl = document.getElementById('sm2d-npc-bubble');
      const W = window.innerWidth || 1280;
      const H = window.innerHeight || 720;
      const groundH = Math.max(115, Math.min(180, H * 0.22));
      const sidewalkBaseY = H - groundH + groundH * 0.20;
      const scaleFactor = Math.max(0.76, Math.min(1.16, (W / 1280) * 0.92 + 0.14));

      const npcs = _getActiveZoneNpcs();

      // Update floating speech bubble position
      if (bubEl) {
        const bNpc = streetCrimeState.bubbleTimer > 0 ? npcs.find((n) => n.id === streetCrimeState.bubbleNpcId) : null;
        if (bNpc) {
          const sx = (bNpc.x / G.SM2D_PANEL_W) * W;
          const sy = sidewalkBaseY - (bNpc.hBase + 16) * scaleFactor;
          bubEl.textContent = streetCrimeState.bubbleText;
          bubEl.className = 'show ' + (streetCrimeState.bubbleKind === 'alert' ? 'alert' : 'friendly');
          bubEl.style.left = `${Math.max(70, Math.min(W - 70, sx)).toFixed(1)}px`;
          bubEl.style.top = `${Math.max(82, sy).toFixed(1)}px`;
        } else {
          bubEl.className = '';
        }
      }

      // Update floating NPC action pill (nearest adult NPC or clicked NPC)
      if (!pillEl) return;
      if (G.streetMap2DState.mode === 'bike' || nyopetState.open || brawlState.open || G.streetWorld.shopOpen || (typeof G.phoneState !== 'undefined' && G.phoneState.open)) {
        pillEl.className = '';
        return;
      }

      let target = null;
      if (streetCrimeState.selectedNpcId) {
        const sel = npcs.find((n) => n.id === streetCrimeState.selectedNpcId && !n.cfg.safe);
        if (sel && Math.abs(sel.x - G.streetMap2DState.worldX) < 340) target = sel;
        else streetCrimeState.selectedNpcId = null;
      }
      if (!target) {
        let bestD = 122;
        for (let i = 0; i < npcs.length; i++) {
          if (npcs[i].cfg.safe) continue;
          const d = Math.abs(npcs[i].x - G.streetMap2DState.worldX);
          if (d < bestD) { bestD = d; target = npcs[i]; }
        }
      }

      if (!target) {
        pillEl.className = '';
        return;
      }

      const sx = (target.x / G.SM2D_PANEL_W) * W;
      const sy = sidewalkBaseY - (target.hBase + 58) * scaleFactor;
      pillEl.className = 'show';
      pillEl.style.left = `${Math.max(92, Math.min(W - 92, sx)).toFixed(1)}px`;
      pillEl.style.top = `${Math.max(108, sy).toFixed(1)}px`;
      pillEl.dataset.npcId = target.id;

      const nmEl = document.getElementById('sm2d-npc-name');
      const rwEl = document.getElementById('sm2d-npc-reward');
      const btnNy = document.getElementById('sm2d-btn-nyopet');
      if (nmEl) nmEl.textContent = target.cfg.label;
      if (rwEl) rwEl.textContent = `Rp${Math.round(target.cfg.pickMin/1000)}–${Math.round(target.cfg.pickMax/1000)}rb`;
      if (btnNy) {
        const cd = streetCrimeState.cooldowns[target.id] || 0;
        btnNy.disabled = cd > 0;
        btnNy.textContent = cd > 0 ? `Waspada (${Math.ceil(cd)}s)` : 'Nyopet';
      }
    }

    // ---------- SISTEM NYOPET ----------
    function openNyopetMiniGame(npcId) {
      if (G.v17IsNightCurfew()) {
        if (typeof G.showToast === 'function') G.showToast('Jalanan lagi kosong melompong, nggak ada orang lewat.');
        return false;
      }
      if (typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.mode === 'bike') {
        if (typeof G.showToast === 'function') G.showToast('Turun dari kendaraan dulu untuk Nyopet.');
        return false;
      }
      const cfg = NPC_INTERACT_CONFIG[npcId];
      if (!cfg || cfg.safe) {
        _showNpcBubble(npcId || 'warga', 'Permisi!', 'friendly', 2.0);
        return false;
      }
      if ((streetCrimeState.cooldowns[npcId] || 0) > 0) {
        if (typeof G.showToast === 'function') G.showToast(`${cfg.label} masih waspada! Tunggu sebentar.`);
        return false;
      }
      nyopetState.open = true;
      nyopetState.npcId = npcId;
      nyopetState.phase = 'aim';
      nyopetState.needlePos = 0.05;
      nyopetState.needleDir = 1;
      nyopetState.sweetWidth = cfg.sweetWidth;
      nyopetState.sweetStart = 0.22 + Math.random() * (0.56 - cfg.sweetWidth);
      nyopetState.speed = cfg.speed;

      const ov = document.getElementById('nyopet-overlay');
      const ga = document.getElementById('ny-game-area');
      const ra = document.getElementById('ny-result-area');
      const ti = document.getElementById('ny-title');
      const su = document.getElementById('ny-sub');
      const sz = document.getElementById('ny-sweet-zone');
      const nd = document.getElementById('ny-needle');
      if (ti) ti.textContent = `Nyopet ${cfg.label}`;
      if (su) su.textContent = `Tekan Space atau klik TARIK saat jarum di zona hijau! (Rp${Math.round(cfg.pickMin/1000)}–${Math.round(cfg.pickMax/1000)}rb)`;
      if (sz) {
        sz.style.left = `${(nyopetState.sweetStart * 100).toFixed(1)}%`;
        sz.style.width = `${(nyopetState.sweetWidth * 100).toFixed(1)}%`;
      }
      if (nd) nd.style.left = '5%';
      if (ga) ga.style.display = 'block';
      if (ra) ra.style.display = 'none';
      if (ov) ov.classList.add('open');
      G.playTone(420, 0.06, 'triangle', 0.05);
      return true;
    }

    function closeNyopetMiniGame() {
      nyopetState.open = false;
      const ov = document.getElementById('nyopet-overlay');
      if (ov) ov.classList.remove('open');
    }

    function attemptNyopetPull(forcedHit = null) {
      if (!nyopetState.open || nyopetState.phase !== 'aim') return null;
      const cfg = NPC_INTERACT_CONFIG[nyopetState.npcId];
      if (!cfg) return null;

      const inSweet = forcedHit !== null
        ? !!forcedHit
        : (nyopetState.needlePos >= nyopetState.sweetStart && nyopetState.needlePos <= (nyopetState.sweetStart + nyopetState.sweetWidth));

      const ga = document.getElementById('ny-game-area');
      const ra = document.getElementById('ny-result-area');
      const bd = document.getElementById('ny-result-badge');
      const ds = document.getElementById('ny-result-desc');
      const ac = document.getElementById('ny-result-actions');
      if (ga) ga.style.display = 'none';
      if (ra) ra.style.display = 'block';

      if (inSweet) {
        nyopetState.phase = 'success';
        const gain = Math.round((cfg.pickMin + Math.random() * (cfg.pickMax - cfg.pickMin)) / 500) * 500;
        G.sim.money = (G.sim.money || 0) + gain;
        G.sim.earnedToday = (G.sim.earnedToday || 0) + gain;
        streetCrimeState.cooldowns[cfg.id] = 28;
        _setStreetHeat(streetCrimeState.heat + 1);
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
        G.playTone(659.25, 0.07, 'triangle', 0.07);
        setTimeout(() => G.playTone(880, 0.11, 'triangle', 0.07), 70);
        if (typeof G.showToast === 'function') G.showToast(`Mulus! +${G._formatMap2DRp(gain)} dari ${cfg.label}.`);
        if (bd) { bd.className = 'ny-result-badge ok'; bd.textContent = `BERHASIL! +${G._formatMap2DRp(gain)}`; }
        if (ds) ds.textContent = 'Tangan lihai tanpa ketahuan. Hati-hati, lingkungan mulai agak waspada (+1 Heat).';
        if (ac) ac.innerHTML = `<button type="button" class="ny-btn primary" id="ny-btn-done">Sip, Lanjut</button>`;
        const doneBtn = document.getElementById('ny-btn-done');
        if (doneBtn) doneBtn.addEventListener('click', closeNyopetMiniGame);
        return { ok: true, gain };
      } else {
        nyopetState.phase = 'fail';
        streetCrimeState.cooldowns[cfg.id] = 22;
        _setStreetHeat(streetCrimeState.heat + 1);
        _showNpcBubble(cfg.id, 'MALING! WOY!', 'alert', 3.4);
        G.playTone(300, 0.12, 'sawtooth', 0.06);
        setTimeout(() => G.playTone(220, 0.16, 'sawtooth', 0.06), 110);
        if (bd) { bd.className = 'ny-result-badge fail'; bd.textContent = 'KETAHUAN! "MALING! WOY!"'; }
        if (ds) ds.textContent = `${cfg.label} sadar dan langsung marah! Hadapi atau kabur sekarang?`;
        const fleeCost = G.streetMap2DState.mode === 'bike' ? 6 : 14;
        if (ac) {
          ac.innerHTML = `<button type="button" class="ny-btn fight" id="ny-btn-fight">Hadapi (Ajak Ribut)</button>
            <button type="button" class="ny-btn flee" id="ny-btn-flee">Kabur! (-${fleeCost} Energi)</button>`;
        }
        const fBtn = document.getElementById('ny-btn-fight');
        const flBtn = document.getElementById('ny-btn-flee');
        if (fBtn) fBtn.addEventListener('click', () => { closeNyopetMiniGame(); openStreetBrawl(cfg.id); });
        if (flBtn) flBtn.addEventListener('click', () => {
          G.sim.energy = Math.max(5, (G.sim.energy || 50) - fleeCost);
          if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
          if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
          closeNyopetMiniGame();
          if (typeof G.showToast === 'function') G.showToast(`Kabur! -${fleeCost} Energi${G.streetMap2DState.mode === 'bike' ? ' (cepat naik BeAT Drag!)' : ''}.`);
        });
        return { ok: false, gain: 0 };
      }
    }

    function tickNyopet(dt) {
      _syncStreetCrimeOverlays(dt);
      if (!nyopetState.open || nyopetState.phase !== 'aim') return;
      const safeNdt = Math.min(0.05, Math.max(0, Number.isFinite(dt) ? dt : 0.016));
      nyopetState.needlePos += nyopetState.needleDir * nyopetState.speed * safeNdt;
      if (nyopetState.needlePos >= 0.98) { nyopetState.needlePos = 0.98; nyopetState.needleDir = -1; }
      if (nyopetState.needlePos <= 0.02) { nyopetState.needlePos = 0.02; nyopetState.needleDir = 1; }
      const nd = document.getElementById('ny-needle');
      if (nd) nd.style.left = `${(nyopetState.needlePos * 100).toFixed(1)}%`;
    }

    // ---------- SISTEM AJAK RIBUT (ARENA TARUNG GANG 2D v3 — Auto Alpha-Bounds + Gaya 1 WebGL GLSL VFX) ----------
    const BRAWL_TARGET_HEIGHT = 320;
    const _brawlBoundsCache = new WeakMap();
    let _brawlScanCanvas = null;
    let _brawlScanCtx = null;

    function _getBrawlVisibleBounds(img) {
      if (!img || !img.width || !img.height) return null;
      const cached = _brawlBoundsCache.get(img);
      if (cached) return cached;
      try {
        const maxDim = 256;
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const sw = Math.max(1, Math.round(img.width * ratio));
        const sh = Math.max(1, Math.round(img.height * ratio));
        if (!_brawlScanCanvas) {
          _brawlScanCanvas = document.createElement('canvas');
          _brawlScanCtx = _brawlScanCanvas.getContext('2d', { willReadFrequently: true });
        }
        _brawlScanCanvas.width = sw;
        _brawlScanCanvas.height = sh;
        _brawlScanCtx.clearRect(0, 0, sw, sh);
        _brawlScanCtx.drawImage(img, 0, 0, sw, sh);
        const data = _brawlScanCtx.getImageData(0, 0, sw, sh).data;
        let minY = sh, maxY = -1, minX = sw, maxX = -1;
        for (let y = 0; y < sh; y++) {
          const row = y * sw * 4;
          for (let x = 0; x < sw; x++) {
            if (data[row + x * 4 + 3] > 20) {
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
            }
          }
        }
        if (maxY < minY) {
          const fb = { minY: 0, maxY: img.height, visibleH: img.height, centerX: img.width * 0.5 };
          _brawlBoundsCache.set(img, fb);
          return fb;
        }
        const inv = 1 / ratio;
        const res = {
          minY: minY * inv,
          maxY: Math.min(img.height, (maxY + 1) * inv),
          visibleH: Math.max(24, (maxY - minY + 1) * inv),
          centerX: ((minX + maxX + 1) * 0.5) * inv
        };
        _brawlBoundsCache.set(img, res);
        return res;
      } catch (e) {
        return { minY: 0, maxY: img.height, visibleH: img.height, centerX: img.width * 0.5 };
      }
    }

    function _computeBrawlNormMetrics(img, fallbackAnchorX, fallbackBotY, heightMult = 1.0, refImg = null) {
      const b = _getBrawlVisibleBounds(img);
      const refB = refImg ? _getBrawlVisibleBounds(refImg) : b;
      const denomH = (refB && refB.visibleH) ? refB.visibleH : ((b && b.visibleH) ? b.visibleH : ((img && img.height) ? img.height : 320));
      if (!b) {
        const h = (img && img.height) ? img.height : 320;
        return {
          scale: (BRAWL_TARGET_HEIGHT * heightMult) / Math.max(40, denomH),
          anchorX: (typeof fallbackAnchorX === 'number' && isFinite(fallbackAnchorX)) ? fallbackAnchorX : ((img && img.width) ? img.width * 0.5 : 100),
          botY: (typeof fallbackBotY === 'number' && isFinite(fallbackBotY)) ? fallbackBotY : h
        };
      }
      return {
        scale: (BRAWL_TARGET_HEIGHT * heightMult) / Math.max(40, denomH),
        anchorX: (typeof fallbackAnchorX === 'number' && isFinite(fallbackAnchorX)) ? fallbackAnchorX : b.centerX,
        botY: b.maxY
      };
    }

    // Gaya 1 — Sifu / Yakuza / Tekken 8 WebGL GLSL Hit Particle & Telegraph Shader Engine
    const BrawlShaderVFX = (function createBrawlShaderVFX() {
      let gl = null;
      let prog = null;
      let buf = null;
      let aPos = -1, aUv = -1, aCol = -1, aMeta = -1;
      let uRes = null, uShake = null, uTime = null;
      let initialized = false;
      let failed = false;
      let items = [];
      let clockT = 0;
      const MAX_QUADS = 260;
      const FLOATS_PER_VERT = 12; // x,y, u,v, r,g,b,a, type,lifeNorm,seed,param
      const vertData = new Float32Array(MAX_QUADS * 6 * FLOATS_PER_VERT);

      const VS_SRC = `
        attribute vec2 a_pos;
        attribute vec2 a_uv;
        attribute vec4 a_col;
        attribute vec4 a_meta;
        uniform vec2 u_res;
        uniform vec2 u_shake;
        varying vec2 v_uv;
        varying vec4 v_col;
        varying vec4 v_meta;
        void main() {
          vec2 p = a_pos + u_shake;
          vec2 clip = (p / u_res) * 2.0 - 1.0;
          gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
          v_uv = a_uv;
          v_col = a_col;
          v_meta = a_meta;
        }
      `;

      const FS_SRC = `
        precision mediump float;
        varying vec2 v_uv;
        varying vec4 v_col;
        varying vec4 v_meta;
        uniform float u_time;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
        float fbm(vec2 p) {
          float v = 0.0;
          v += 0.62 * vnoise(p);
          v += 0.38 * vnoise(p * 2.13 + vec2(3.7, 1.9));
          return v;
        }

        void main() {
          vec2 p = v_uv * 2.0 - 1.0;
          float typ = v_meta.x;
          float life = clamp(v_meta.y, 0.0, 1.0);
          float seed = v_meta.z;
          float param = v_meta.w;

          if (typ < 0.5) {
            // TYPE 0: Velocity-Stretched Impact Spark Quad (incandescent white core + warm falloff)
            float d = length(vec2(p.x * 1.15, p.y * 2.6));
            float core = exp(-d * d * 18.0);
            float halo = exp(-d * d * 3.6);
            float tail = smoothstep(-1.0, 0.35, p.x);
            float alpha = clamp((core * 1.35 + halo * 0.65) * tail * life * v_col.a, 0.0, 1.0);
            vec3 col = mix(v_col.rgb, vec3(1.0, 0.98, 0.92), clamp(core * 1.15, 0.0, 1.0));
            gl_FragColor = vec4(col, alpha);
          } else if (typ < 1.5) {
            // TYPE 1: SDF Air-Shockwave Ring with subtle chromatic edge split
            float r = length(p);
            float prog = 1.0 - life;
            float ringR = mix(0.14, 0.90, 1.0 - pow(1.0 - prog, 2.2));
            float thick = mix(0.14, 0.035, prog) * param;
            float ch = 0.024 * (1.0 - prog * 0.5);
            float ringR_c = smoothstep(thick, 0.0, abs(r - (ringR + ch)));
            float ringG_c = smoothstep(thick, 0.0, abs(r - ringR));
            float ringB_c = smoothstep(thick, 0.0, abs(r - (ringR - ch)));
            vec3 chroma = vec3(ringR_c, ringG_c, ringB_c);
            float innerFlash = exp(-r * r * 14.0) * max(0.0, 1.0 - prog * 3.2);
            vec3 col = v_col.rgb * chroma + vec3(1.0, 0.96, 0.88) * innerFlash;
            float alpha = clamp((max(ringG_c, max(ringR_c, ringB_c)) * 0.72 + innerFlash * 0.85) * life * v_col.a, 0.0, 1.0);
            gl_FragColor = vec4(col, alpha);
          } else if (typ < 2.5) {
            // TYPE 2: FBM Procedural Impact Dust / Sweat Mist Puff
            float r = length(p);
            float mask = smoothstep(1.0, 0.12, r);
            float n = fbm(p * 2.4 + vec2(seed * 7.1, -u_time * 1.6 + seed * 3.3));
            float cloud = smoothstep(0.28, 0.82, n) * mask;
            float alpha = clamp(cloud * life * v_col.a, 0.0, 1.0);
            gl_FragColor = vec4(v_col.rgb, alpha);
          } else {
            // TYPE 3: Anamorphic 4-Point Lens Glint Telegraph (replaces yellow '!')
            float prog = 1.0 - life;
            float pulse = sin(prog * 3.14159265);
            float hStreak = exp(-abs(p.y) * 26.0) * exp(-abs(p.x) * 2.2);
            float vStreak = exp(-abs(p.x) * 24.0) * exp(-abs(p.y) * 3.8);
            float diag1 = exp(-abs(p.x + p.y) * 20.0) * exp(-length(p) * 4.5);
            float diag2 = exp(-abs(p.x - p.y) * 20.0) * exp(-length(p) * 4.5);
            float core = exp(-dot(p, p) * 26.0);
            float energy = hStreak * 1.25 + vStreak * 0.75 + (diag1 + diag2) * 0.35 + core * 1.4;
            vec3 col = mix(v_col.rgb, vec3(1.0, 0.97, 0.86), clamp(core * 1.1 + hStreak * 0.55, 0.0, 1.0));
            float alpha = clamp(energy * pulse * v_col.a, 0.0, 1.0);
            gl_FragColor = vec4(col, alpha);
          }
        }
      `;

      function ensureInit() {
        if (initialized || failed) return initialized;
        const c = document.getElementById('sb-vfx-gl');
        if (!c) return false;
        c.width = 1280;
        c.height = 720;
        const ctx = c.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true, preserveDrawingBuffer: false })
          || c.getContext('experimental-webgl', { alpha: true, premultipliedAlpha: false });
        if (!ctx) { failed = true; return false; }
        gl = ctx;

        function compile(type, src) {
          const sh = gl.createShader(type);
          gl.shaderSource(sh, src);
          gl.compileShader(sh);
          if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
            console.warn('BrawlShaderVFX shader error:', gl.getShaderInfoLog(sh));
            return null;
          }
          return sh;
        }
        const vs = compile(gl.VERTEX_SHADER, VS_SRC);
        const fs = compile(gl.FRAGMENT_SHADER, FS_SRC);
        if (!vs || !fs) { failed = true; return false; }
        prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { failed = true; return false; }

        aPos = gl.getAttribLocation(prog, 'a_pos');
        aUv = gl.getAttribLocation(prog, 'a_uv');
        aCol = gl.getAttribLocation(prog, 'a_col');
        aMeta = gl.getAttribLocation(prog, 'a_meta');
        uRes = gl.getUniformLocation(prog, 'u_res');
        uShake = gl.getUniformLocation(prog, 'u_shake');
        uTime = gl.getUniformLocation(prog, 'u_time');

        buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, vertData.byteLength, gl.DYNAMIC_DRAW);
        initialized = true;
        return true;
      }

      function hexToRgb01(hex) {
        if (!hex || typeof hex !== 'string') return [1.0, 0.72, 0.34];
        const m = hex.replace('#', '');
        if (m.length !== 6) return [1.0, 0.72, 0.34];
        return [
          parseInt(m.slice(0, 2), 16) / 255,
          parseInt(m.slice(2, 4), 16) / 255,
          parseInt(m.slice(4, 6), 16) / 255
        ];
      }

      function pushItem(it) {
        if (items.length >= MAX_QUADS) items.shift();
        items.push(it);
      }

      return {
        clear() {
          items = [];
          if (gl) {
            gl.viewport(0, 0, 1280, 720);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
          }
        },
        spawnHit(x, y, dir = 1, isKick = false, isCrit = false, isGuard = false, hexColor = null) {
          ensureInit();
          const baseCol = isGuard ? [0.46, 0.80, 1.0]
            : (isCrit ? [1.0, 0.84, 0.30]
            : (hexColor ? hexToRgb01(hexColor) : [1.0, 0.56, 0.20]));

          // 1. SDF Shockwave Ring
          pushItem({
            type: 1, x, y, vx: 0, vy: 0, drag: 1, grav: 0,
            w: isCrit ? 156 : (isKick ? 132 : (isGuard ? 104 : 96)),
            h: isCrit ? 156 : (isKick ? 132 : (isGuard ? 104 : 96)),
            rot: 0, alignVel: false,
            r: baseCol[0], g: baseCol[1], b: baseCol[2], a: isCrit ? 0.95 : 0.82,
            life: isCrit ? 0.22 : 0.16, maxLife: isCrit ? 0.22 : 0.16,
            seed: Math.random() * 10, param: isCrit ? 1.25 : 1.0
          });

          // 2. Velocity-Stretched Impact Sparks
          const sparkCount = isCrit ? 28 : (isKick ? 20 : (isGuard ? 14 : 14));
          for (let i = 0; i < sparkCount; i++) {
            const spread = (Math.random() - 0.5) * 1.95;
            const baseAng = dir >= 0 ? spread : (Math.PI + spread);
            const ang = (Math.random() < 0.35) ? (Math.random() * Math.PI * 2) : baseAng;
            const spd = (isCrit ? 320 : 230) + Math.random() * (isKick ? 520 : 420);
            const len = 18 + Math.random() * (isCrit ? 34 : 24);
            const thick = 5.5 + Math.random() * 5.0;
            const maxL = 0.14 + Math.random() * 0.18;
            pushItem({
              type: 0, x, y,
              vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 45,
              drag: 0.04, grav: 580,
              w: len, h: thick, rot: ang, alignVel: true,
              r: baseCol[0], g: baseCol[1], b: baseCol[2], a: 0.96,
              life: maxL, maxLife: maxL, seed: Math.random() * 10, param: 1.0
            });
          }

          // 3. FBM Impact Mist / Dust Puffs
          const mistCount = isCrit ? 7 : 5;
          for (let i = 0; i < mistCount; i++) {
            const ang = (Math.random() - 0.5) * 2.4 + (dir >= 0 ? 0 : Math.PI);
            const spd = 45 + Math.random() * 110;
            const sz = 44 + Math.random() * 38;
            const maxL = 0.26 + Math.random() * 0.18;
            pushItem({
              type: 2, x: x + (Math.random() - 0.5) * 16, y: y + (Math.random() - 0.5) * 16,
              vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 28,
              drag: 0.14, grav: -20,
              w: sz, h: sz, rot: Math.random() * 6.28, alignVel: false,
              r: isGuard ? 0.65 : 0.92, g: isGuard ? 0.86 : 0.84, b: isGuard ? 1.0 : 0.72,
              a: isGuard ? 0.34 : 0.36,
              life: maxL, maxLife: maxL, seed: Math.random() * 20, param: 1.0
            });
          }
        },
        spawnDust(x, y, dir = 1, count = 6) {
          ensureInit();
          for (let i = 0; i < count; i++) {
            const sz = 28 + Math.random() * 28;
            const maxL = 0.28 + Math.random() * 0.18;
            pushItem({
              type: 2,
              x: x + (Math.random() - 0.5) * 24,
              y: y - 8 - Math.random() * 10,
              vx: dir * (40 + Math.random() * 95),
              vy: -18 - Math.random() * 45,
              drag: 0.18, grav: -12,
              w: sz, h: sz, rot: Math.random() * 6.28, alignVel: false,
              r: 0.88, g: 0.81, b: 0.69, a: 0.34,
              life: maxL, maxLife: maxL, seed: Math.random() * 20, param: 1.0
            });
          }
        },
        spawnTelegraphGlint(x, y) {
          ensureInit();
          pushItem({
            type: 3, x, y, vx: 0, vy: 0, drag: 1, grav: 0,
            w: 168, h: 92, rot: 0, alignVel: false,
            r: 1.0, g: 0.34, b: 0.16, a: 0.96,
            life: 0.38, maxLife: 0.38, seed: Math.random() * 10, param: 1.0
          });
        },
        updateAndRender(dt, shakeX = 0, shakeY = 0) {
          clockT += dt;
          for (let i = items.length - 1; i >= 0; i--) {
            const it = items[i];
            it.life -= dt;
            if (it.life <= 0) { items.splice(i, 1); continue; }
            it.x += it.vx * dt;
            it.y += it.vy * dt;
            it.vy += it.grav * dt;
            if (it.drag < 1) {
              const d = Math.pow(it.drag, dt);
              it.vx *= d;
              it.vy *= d;
            }
            if (it.alignVel) {
              const spd = Math.hypot(it.vx, it.vy);
              if (spd > 5) it.rot = Math.atan2(it.vy, it.vx);
            }
            if (it.type === 2) {
              it.w += 42 * dt;
              it.h += 42 * dt;
            }
          }
          if (!ensureInit()) return;
          gl.viewport(0, 0, 1280, 720);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          if (!items.length) return;

          let off = 0;
          const count = Math.min(items.length, MAX_QUADS);
          for (let i = 0; i < count; i++) {
            const it = items[i];
            const lifeNorm = Math.max(0, Math.min(1, it.life / Math.max(0.001, it.maxLife)));
            let hw = it.w * 0.5;
            const hh = it.h * 0.5;
            if (it.type === 0) {
              const spdBoost = Math.min(2.2, Math.hypot(it.vx, it.vy) / 260);
              hw = it.w * 0.5 * (0.65 + 0.65 * spdBoost) * (0.4 + 0.6 * lifeNorm);
            }
            const c = Math.cos(it.rot), s = Math.sin(it.rot);
            const x0 = it.x + (-hw * c - -hh * s), y0 = it.y + (-hw * s + -hh * c);
            const x1 = it.x + ( hw * c - -hh * s), y1 = it.y + ( hw * s + -hh * c);
            const x2 = it.x + ( hw * c -  hh * s), y2 = it.y + ( hw * s +  hh * c);
            const x3 = it.x + (-hw * c -  hh * s), y3 = it.y + (-hw * s +  hh * c);

            const verts = [
              x0, y0, 0, 0,
              x1, y1, 1, 0,
              x2, y2, 1, 1,
              x0, y0, 0, 0,
              x2, y2, 1, 1,
              x3, y3, 0, 1
            ];
            for (let v = 0; v < 6; v++) {
              vertData[off++] = verts[v * 4];
              vertData[off++] = verts[v * 4 + 1];
              vertData[off++] = verts[v * 4 + 2];
              vertData[off++] = verts[v * 4 + 3];
              vertData[off++] = it.r;
              vertData[off++] = it.g;
              vertData[off++] = it.b;
              vertData[off++] = it.a;
              vertData[off++] = it.type;
              vertData[off++] = lifeNorm;
              vertData[off++] = it.seed;
              vertData[off++] = it.param;
            }
          }

          gl.useProgram(prog);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          gl.uniform2f(uRes, 1280, 720);
          gl.uniform2f(uShake, shakeX, shakeY);
          gl.uniform1f(uTime, clockT);

          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertData.subarray(0, off));

          const stride = FLOATS_PER_VERT * 4;
          gl.enableVertexAttribArray(aPos);
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, stride, 0);
          gl.enableVertexAttribArray(aUv);
          gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, stride, 8);
          gl.enableVertexAttribArray(aCol);
          gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, stride, 16);
          gl.enableVertexAttribArray(aMeta);
          gl.vertexAttribPointer(aMeta, 4, gl.FLOAT, false, stride, 32);

          gl.drawArrays(gl.TRIANGLES, 0, count * 6);
        }
      };
    })();
    window.BrawlShaderVFX = BrawlShaderVFX;

    function _sbSpawnSparks(x, y, color, count, dir = 1, isKick = false, isCrit = false, isGuard = false) {
      BrawlShaderVFX.spawnHit(x, y, dir, isKick, isCrit, isGuard, color);
    }
    function _sbSpawnDust(x, y, dir, count) {
      BrawlShaderVFX.spawnDust(x, y, dir, count || 6);
    }
    function _sbSpawnFloat(x, y, text, color, scale = 1) {
      if (text === '!') return; // v16.29: Replaced yellow '!' box with GLSL anamorphic glint
      brawlState.floats.push({ x, y, text, color, scale, life: 0.64, maxLife: 0.64, vy: -76 });
    }
    function _sbSpawnSlash(x, y, dir, isKick) {
      // v16.29: Replaced flat 2D ctx.arc slash with subtle air-whoosh mist puff in GLSL
      BrawlShaderVFX.spawnDust(x, y, dir, isKick ? 4 : 3);
    }

    function openStreetBrawl(npcId) {
      if (typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.mode === 'bike') {
        if (typeof G.showToast === 'function') G.showToast('Turun dari kendaraan dulu untuk Gulet.');
        return false;
      }
      const cfg = NPC_INTERACT_CONFIG[npcId] || NPC_INTERACT_CONFIG.warga;
      if (cfg.safe) {
        _showNpcBubble(npcId, 'Permisi, dek!', 'friendly', 2.0);
        return false;
      }
      closeNyopetMiniGame();
      brawlState.open = true;
      brawlState.finished = false;
      brawlState.enemyId = cfg.id;
      brawlState.enemyLabel = cfg.label;
      brawlState.enemyLoot = cfg.brawlLoot || 15000;
      brawlState.time = 0;
      brawlState.hitstop = 0;
      brawlState.slowMo = 1;
      brawlState.shake = 0;
      brawlState.combo = 0;
      brawlState.particles = [];
      brawlState.floats = [];
      brawlState.ghosts = [];
      brawlState.slashes = [];
      if (typeof BrawlShaderVFX !== 'undefined') BrawlShaderVFX.clear();
      brawlState.keys = { left: false, right: false, guard: false };
      brawlState.hero = { x: 300, vx: 0, facing: 1, hp: 100, maxHp: 100, state: 'stance', timer: 0, atkDur: 0.38, atkFrame: 0, walkIdx: 0, walkTimer: 0, flash: 0, cdAtk: 0, cdDash: 0, hitDealt: false };
      brawlState.enemy = { x: 860, vx: 0, facing: -1, hp: cfg.enemyHp || 100, maxHp: cfg.enemyHp || 100, state: 'stance', timer: 0, walkIdx: 0, walkTimer: 0, flash: 0, cdAtk: 0.85, telegraph: 0, hitDealt: false };

      const ov = document.getElementById('street-brawl-overlay');
      const en = document.getElementById('sb-enemy-name');
      const rm = document.getElementById('sb-result-modal');
      if (en) en.textContent = cfg.label.toUpperCase();
      if (rm) rm.classList.remove('show');
      if (ov) ov.classList.add('open');
      const ok3D = brawl3DStage.onOpen(window.V189_SELECTED_CHAR || 'bang_udin', cfg.id);
      if (ok3D) {
        _preloadSingleEnemy(cfg.id);
      } else {
        _preloadBrawlAssets();
      }
      _syncBrawlHud();
      G.playTone(210, 0.14, 'sawtooth', 0.06);
      return true;
    }
    window.openStreetBrawl = openStreetBrawl;

    function _syncBrawlHud() {
      const hBar = document.getElementById('sb-hero-hp-bar');
      const hTxt = document.getElementById('sb-hero-hp-txt');
      const eBar = document.getElementById('sb-enemy-hp-bar');
      const eTxt = document.getElementById('sb-enemy-hp-txt');
      const cb = document.getElementById('sb-combo-pill');
      const cBan = document.getElementById('sb-combo-banner');
      const cNum = document.getElementById('sb-cb-num');
      if (hBar) hBar.style.width = `${Math.max(0, (brawlState.hero.hp / brawlState.hero.maxHp) * 100)}%`;
      if (hTxt) hTxt.textContent = Math.max(0, Math.round(brawlState.hero.hp));
      if (eBar) eBar.style.width = `${Math.max(0, (brawlState.enemy.hp / brawlState.enemy.maxHp) * 100)}%`;
      if (eTxt) eTxt.textContent = Math.max(0, Math.round(brawlState.enemy.hp));
      if (cb) cb.textContent = 'TARUNG GANG';
      if (cBan) {
        const showCb = brawlState.combo >= 2;
        cBan.classList.toggle('show', showCb);
        if (showCb && cNum) cNum.textContent = String(brawlState.combo);
      }
      // Sync Hero & Enemy Hex Portraits
      const hAv = document.getElementById('sb-hero-avatar');
      const cid = window.V189_SELECTED_CHAR || 'bang_udin';
      if (hAv && typeof G.V189_CHAR_PORTRAITS !== 'undefined' && G.V189_CHAR_PORTRAITS[cid]) {
        if (hAv.dataset.cid !== cid) {
          hAv.src = G.V189_CHAR_PORTRAITS[cid];
          hAv.dataset.cid = cid;
        }
      }
      const eAv = document.getElementById('sb-enemy-avatar');
      if (eAv && typeof STREET_BRAWL_ASSETS !== 'undefined') {
        const ek = brawlState.enemyId === 'warga' ? 'wargaEnemy' : (brawlState.enemyId === 'karyawan' ? 'karyawanEnemy' : 'pemulungEnemy');
        const eData = STREET_BRAWL_ASSETS[ek] && STREET_BRAWL_ASSETS[ek].idle && STREET_BRAWL_ASSETS[ek].idle[0] && STREET_BRAWL_ASSETS[ek].idle[0].dataUrl;
        if (eData && eAv.dataset.ek !== ek) {
          eAv.src = eData;
          eAv.dataset.ek = ek;
        }
      }
      // Sync 3-segment Stamina/Dash (hero) & Guard/Poise (enemy) gauges
      const hSegs = document.querySelectorAll('#sb-hero-segs .v203-seg');
      if (hSegs.length === 3) {
        const dashReady = (brawlState.hero.cdDash || 0) <= 0.05;
        const atkReady = (brawlState.hero.cdAtk || 0) <= 0.05;
        const ePct = (typeof G.sim !== 'undefined' && typeof G.sim.energy === 'number') ? G.sim.energy : 80;
        hSegs[0].classList.toggle('on', ePct >= 15);
        hSegs[1].classList.toggle('on', dashReady);
        hSegs[2].classList.toggle('on', atkReady && ePct >= 35);
      }
      const eSegs = document.querySelectorAll('#sb-enemy-segs .v203-seg');
      if (eSegs.length === 3) {
        const hpRatio = brawlState.enemy.maxHp > 0 ? (brawlState.enemy.hp / brawlState.enemy.maxHp) : 0;
        const notStun = brawlState.enemy.state !== 'recoil' && brawlState.enemy.state !== 'ko';
        eSegs[0].classList.toggle('on', hpRatio > 0.15 && notStun);
        eSegs[1].classList.toggle('on', hpRatio > 0.45 && notStun);
        eSegs[2].classList.toggle('on', hpRatio > 0.72 && notStun);
      }
    }

    function finishStreetBrawl(outcome) {
      // outcome: 'win' | 'loss' | 'flee'
      if (brawlState.finished) return;
      brawlState.finished = true;
      brawlState.slowMo = 0.28;
      const rm = document.getElementById('sb-result-modal');
      const rt = document.getElementById('sb-res-title');
      const rd = document.getElementById('sb-res-desc');
      if (outcome === 'win') {
        const loot = brawlState.enemyLoot || 15000;
        G.sim.money = (G.sim.money || 0) + loot;
        G.sim.earnedToday = (G.sim.earnedToday || 0) + loot;
        G.sim.energy = Math.max(5, (G.sim.energy || 50) - 10);
        G.sim.mood = Math.min(100, (G.sim.mood || 60) + 6);
        _setStreetHeat(streetCrimeState.heat + 1);
        streetCrimeState.cooldowns[brawlState.enemyId] = 35;
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
        G.playTone(523.25, 0.08, 'triangle', 0.08);
        setTimeout(() => G.playTone(783.99, 0.16, 'triangle', 0.08), 90);
        if (rt) rt.textContent = 'MENANG!';
        if (rd) rd.textContent = `${brawlState.enemyLabel} tumbang! Loot +${G._formatMap2DRp(loot)}, Mood +6, Energi -10.`;
      } else if (outcome === 'loss') {
        const igdFee = Math.min(18000, Math.max(0, G.sim.money || 0));
        G.sim.money = Math.max(0, (G.sim.money || 0) - igdFee);
        G.sim.energy = Math.max(45, (G.sim.energy || 30));
        G.sim.rsVisits = (G.sim.rsVisits || 0) + 1;
        if (typeof saveHealthState === 'function') saveHealthState();
        _setStreetHeat(Math.max(0, streetCrimeState.heat - 1));
        // Fase 2: Warga antar Bang Udin ke IGD Klinik & RS Melati (Zona 3) — anti-softlock
        G.streetMap2DState.currentZone = 2;
        G.streetMap2DState.worldX = 224;
        G.streetMap2DState.targetX = 224;
        G.streetMap2DState.moving = false;
        G.streetMap2DState.pendingLandmarkId = null;
        if (typeof G.syncStreetMap2DZoneUI === 'function') G.syncStreetMap2DZoneUI();
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
        G.playTone(180, 0.25, 'sawtooth', 0.06);
        if (rt) rt.textContent = 'DIBAWA KE IGD!';
        const feeNote = igdFee > 0 ? `Biaya perban IGD ${G._formatMap2DRp(igdFee)}` : 'Biaya IGD dibantu subsidi warga (gratis)';
        if (rd) rd.textContent = `Babak belur! Warga mengantar Bang Udin ke IGD Klinik & RS Melati (Zona 3). ${feeNote}, Energi pulih ke ${Math.round(G.sim.energy)}%.`;
        if (typeof G.showToast === 'function') G.showToast('Dibawa ke IGD Klinik & RS Melati (Zona 3)!');
      } else {
        G.sim.energy = Math.max(5, (G.sim.energy || 50) - 18);
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
        closeStreetBrawlOverlay();
        if (typeof G.showToast === 'function') G.showToast('Kabur dari perkelahian! (-18 Energi)');
        return;
      }
      if (rm) rm.classList.add('show');
    }

    function closeStreetBrawlOverlay() {
      brawlState.open = false;
      const ov = document.getElementById('street-brawl-overlay');
      const rm = document.getElementById('sb-result-modal');
      if (rm) rm.classList.remove('show');
      if (ov) ov.classList.remove('open');
      if (typeof G.renderStreetMap2DCanvas === 'function') G.renderStreetMap2DCanvas();
    }

    function _getBrawlHeroAtkMeta(kind) {
      const m = kind === 'kick' ? STREET_BRAWL_ASSETS.mmaKickMeta : STREET_BRAWL_ASSETS.rightHookMeta;
      const frames = kind === 'kick' ? STREET_BRAWL_ASSETS.mmaKick : STREET_BRAWL_ASSETS.rightHook;
      return {
        dur: (m && m.dur) || (kind === 'kick' ? 0.52 : 0.38),
        cd: (m && m.cd) || (kind === 'kick' ? 0.55 : 0.40),
        impactIdx: (m && Number.isFinite(m.impactIdx)) ? m.impactIdx : (kind === 'kick' ? 4 : 2),
        frameCount: Array.isArray(frames) && frames.length ? frames.length : 1,
        scale: (m && m.scale) || 0.88
      };
    }

    function tryBrawlHeroAttack(kind) {
      if (!brawlState.open || brawlState.finished) return;
      const h = brawlState.hero;
      if (h.state === 'jab' || h.state === 'kick' || h.state === 'hit' || h.cdAtk > 0) return;
      const am = _getBrawlHeroAtkMeta(kind);
      h.state = kind;
      h.atkDur = am.dur;
      h.timer = am.dur;
      h.atkFrame = 0;
      h.cdAtk = am.cd;
      h.hitDealt = false;
      h.hitDealt2 = false;
      G.playTone(kind === 'kick' ? 170 : 280, 0.05, 'sine', 0.04); // subtle windup whoosh
    }

    function tryBrawlHeroDash() {
      if (!brawlState.open || brawlState.finished) return;
      const h = brawlState.hero;
      if (h.cdDash > 0 || h.state === 'hit') return;
      const dir = brawlState.keys.left ? -1 : (brawlState.keys.right ? 1 : h.facing);
      h.facing = dir;
      h.vx = dir * 720;
      h.cdDash = 0.55;
      _sbSpawnDust(h.x, 608, -dir, 5);
      brawlState.ghosts.push({ x: h.x, facing: h.facing, life: 0.22, maxLife: 0.22 });
      G.playTone(260, 0.08, 'sine', 0.05);
    }

    function tickStreetBrawl(rawDt) {
      if (!brawlState.open) return;
      const safeRaw = Math.min(0.05, Math.max(0, Number.isFinite(rawDt) ? rawDt : 0.016));
      brawlState._lastRawDt = safeRaw;
      const dt = safeRaw * brawlState.slowMo;
      if (brawlState.slowMo < 1 && !brawlState.finished) brawlState.slowMo = Math.min(1, brawlState.slowMo + rawDt * 2);
      if (brawlState.hitstop > 0) {
        brawlState.hitstop = Math.max(0, brawlState.hitstop - rawDt);
        renderStreetBrawlCanvas();
        return;
      }

      brawlState.time += dt;
      brawlState.shake = Math.max(0, brawlState.shake - rawDt * 34);
      const h = brawlState.hero;
      const en = brawlState.enemy;
      const cfg = NPC_INTERACT_CONFIG[brawlState.enemyId] || NPC_INTERACT_CONFIG.warga;

      if (!brawlState.finished) {
        // Hero updates
        h.cdAtk = Math.max(0, h.cdAtk - dt);
        h.cdDash = Math.max(0, h.cdDash - dt);
        h.flash = Math.max(0, h.flash - rawDt);
        h.facing = en.x >= h.x ? 1 : -1;

        if (h.timer > 0) {
          h.timer -= dt;
          if (h.state === 'jab' || h.state === 'kick') {
            const am = _getBrawlHeroAtkMeta(h.state);
            const prog = Math.max(0, Math.min(1, 1 - (h.timer / Math.max(0.001, h.atkDur || am.dur))));
            const fIdx = Math.min(am.frameCount - 1, Math.floor(prog * am.frameCount));
            const prevFIdx = h.atkFrame || 0;
            h.atkFrame = fIdx;
            // v18.9.3: Sawit Man full-motion physical lunge (Flying Knee Punch) & spinning flying cascade (Hurricane Kick)
            if (window.V189_SELECTED_CHAR === 'sawit_man' || window.V189_SELECTED_CHAR === 'legenda_owi') {
              if (h.state === 'jab' && prog >= 0.06 && prog <= 0.72) {
                const distToEn = Math.abs(en.x - h.x);
                if (distToEn > 74) {
                  const spd = prog < 0.35 ? 390 : 450;
                  const step = Math.min(distToEn - 72, spd * dt);
                  h.x = Math.max(110, Math.min(1170, h.x + h.facing * step));
                }
                if ((fIdx === 4 && prevFIdx < 4) || (fIdx === 7 && prevFIdx < 7)) {
                  brawlState.ghosts.push({ x: h.x, facing: h.facing, life: 0.20, maxLife: 0.20 });
                  _sbSpawnDust(h.x, 608, -h.facing, 4);
                }
              } else if (h.state === 'kick' && prog >= 0.08 && prog <= 0.80) {
                const distToEn = Math.abs(en.x - h.x);
                if (distToEn > 70) {
                  const step = Math.min(distToEn - 68, 490 * dt);
                  h.x = Math.max(110, Math.min(1170, h.x + h.facing * step));
                }
                if ((fIdx === 4 && prevFIdx < 4) || (fIdx === 7 && prevFIdx < 7) || (fIdx === 10 && prevFIdx < 10)) {
                  brawlState.ghosts.push({ x: h.x, facing: h.facing, life: 0.24, maxLife: 0.24 });
                  _sbSpawnDust(h.x, 608, -h.facing, 4);
                }
              }
              if (h.state === 'jab' && !h.hitDealt2 && fIdx >= 11 && en.state !== 'ko') {
                if (prevFIdx < 11) {
                  _sbSpawnSlash(h.x + h.facing * 66, 405, h.facing, false);
                  G.playTone(360, 0.06, 'triangle', 0.06);
                }
                if (Math.abs(en.x - h.x) <= 130) {
                  h.hitDealt2 = true;
                  const dmg2 = 8;
                  en.hp = Math.max(0, en.hp - dmg2);
                  en.state = 'recoil';
                  en.timer = 0.22;
                  en.flash = 0.10;
                  en.vx = h.facing * 185;
                  brawlState.combo += 1;
                  brawlState.hitstop = 0.045;
                  brawlState.shake = 6.5;
                  _sbSpawnSparks(en.x - h.facing * 12, 405, '#ffe066', 12, h.facing, false, false, false);
                  _sbSpawnFloat(en.x, 285, `COMBO -${dmg2}`, '#ffe066', 1.02);
                  G.playTone(145, 0.08, 'square', 0.07);
                  _syncBrawlHud();
                  if (en.hp <= 0) { en.state = 'ko'; finishStreetBrawl('win'); }
                }
              } else if (h.state === 'kick' && !h.hitDealt2 && fIdx >= 10 && en.state !== 'ko') {
                if (prevFIdx < 10) {
                  _sbSpawnSlash(h.x + h.facing * 72, 435, h.facing, true);
                  G.playTone(220, 0.07, 'triangle', 0.07);
                }
                if (Math.abs(en.x - h.x) <= 148) {
                  h.hitDealt2 = true;
                  const dmg2 = 12;
                  en.hp = Math.max(0, en.hp - dmg2);
                  en.state = 'recoil';
                  en.timer = 0.32;
                  en.flash = 0.12;
                  en.vx = h.facing * 290;
                  brawlState.combo += 1;
                  brawlState.hitstop = 0.075;
                  brawlState.shake = 10.5;
                  _sbSpawnSparks(en.x - h.facing * 14, 435, '#ff9f43', 16, h.facing, true, true, false);
                  _sbSpawnFloat(en.x, 280, `HURRICANE -${dmg2}`, '#ff9f43', 1.12);
                  G.playTone(135, 0.09, 'square', 0.08);
                  _syncBrawlHud();
                  if (en.hp <= 0) { en.state = 'ko'; finishStreetBrawl('win'); }
                }
              }
            }
            // Sync slash arc, active hitbox, SFX, sparks, hitstop & camera shake precisely to impactIdx!
            if (fIdx >= am.impactIdx && prevFIdx < am.impactIdx) {
              _sbSpawnSlash(h.x + h.facing * (h.state === 'kick' ? 70 : 62), h.state === 'kick' ? 445 : 412, h.facing, h.state === 'kick');
              G.playTone(h.state === 'kick' ? 190 : 320, 0.06, 'triangle', 0.06);
            }
            if (!h.hitDealt && fIdx >= am.impactIdx) {
              const reach = h.state === 'kick' ? 136 : 118;
              if (Math.abs(en.x - h.x) <= reach && en.state !== 'ko') {
                h.hitDealt = true;
                const crit = Math.random() < 0.24;
                const dmg = (h.state === 'kick' ? 18 : 11) + (crit ? 7 : 0);
                en.hp = Math.max(0, en.hp - dmg);
                en.state = 'recoil';
                en.timer = h.state === 'kick' ? 0.30 : 0.20;
                en.flash = 0.10;
                en.telegraph = 0;
                en.vx = h.facing * (h.state === 'kick' ? 260 : 150);
                brawlState.combo += 1;
                brawlState.hitstop = h.state === 'kick' ? 0.085 : 0.05;
                brawlState.shake = h.state === 'kick' ? 10 : 6.0;
                _sbSpawnSparks(en.x - h.facing * 12, h.state === 'kick' ? 445 : 410, crit ? '#ffe066' : '#ff9f43', crit ? 16 : 10, h.facing, h.state === 'kick', crit, false);
                _sbSpawnFloat(en.x, 305, crit ? `CRIT ${dmg}` : `-${dmg}`, crit ? '#ffe066' : '#fff5e0', crit ? 1.15 : 0.95);
                G.playTone(crit ? 150 : 120, 0.09, 'square', 0.07);
                _syncBrawlHud();
                if (en.hp <= 0) {
                  en.state = 'ko';
                  finishStreetBrawl('win');
                }
              }
            }
          }
          if (h.timer <= 0 && h.state !== 'ko') { h.state = 'stance'; h.atkFrame = 0; }
        } else if (!brawlState.keys.guard) {
          const mv = (brawlState.keys.right ? 1 : 0) - (brawlState.keys.left ? 1 : 0);
          if (mv !== 0) {
            h.x += mv * 290 * dt;
            const walkFrames = (brawlState.imgs.heroWalkOutdoor && brawlState.imgs.heroWalkOutdoor.length)
              ? brawlState.imgs.heroWalkOutdoor
              : ((typeof G.sm2dImages !== 'undefined' && G.sm2dImages.walk && G.sm2dImages.walk.length) ? G.sm2dImages.walk : brawlState.imgs.heroWalk);
            const walkLen = Math.max(1, walkFrames.length || 4);
            const stepDur = walkLen >= 10 ? 0.065 : 0.09;
            h.walkTimer += dt;
            if (h.walkTimer >= stepDur) {
              h.walkTimer = 0;
              h.walkIdx = (h.walkIdx + (mv * h.facing >= 0 ? 1 : (walkLen - 1))) % walkLen;
            }
            h.state = 'walk';
          } else if (h.state === 'walk') h.state = 'stance';
        } else if (h.state === 'walk') {
          h.state = 'stance';
        }

        h.x += h.vx * dt;
        h.vx *= Math.pow(0.004, dt);
        h.x = Math.max(96, Math.min(1184, h.x));

        // Enemy AI
        en.cdAtk = Math.max(0, en.cdAtk - dt);
        en.flash = Math.max(0, en.flash - rawDt);
        en.facing = h.x >= en.x ? 1 : -1;
        const _ceKey = brawlState.enemyId === 'warga' ? 'wargaEnemy' : (brawlState.enemyId === 'karyawan' ? 'karyawanEnemy' : (brawlState.enemyId === 'pemulung' ? 'pemulungEnemy' : null));
        const _ceMeta = _ceKey ? STREET_BRAWL_ASSETS[_ceKey] : null;
        const _ceImgs = _ceKey ? brawlState.imgs[_ceKey] : null;
        const isWarga3D = !!(_ceMeta && _ceImgs && _ceImgs.punch.length > 0);
        if (en.telegraph > 0) {
          en.telegraph -= dt;
          if (en.telegraph <= 0) {
            en.state = 'attack';
            if (isWarga3D) {
              const we = _ceMeta;
              en.atkKind = Math.random() < 0.42 ? 'kick' : 'punch';
              const em = en.atkKind === 'kick' ? we.kickMeta : we.punchMeta;
              en.atkDur = (em && em.dur) || (en.atkKind === 'kick' ? 0.56 : 0.42);
              en.timer = en.atkDur;
              en.atkFrame = 0;
            } else {
              en.atkKind = 'punch';
              en.atkDur = 0.34;
              en.timer = 0.34;
              en.atkFrame = 0;
            }
            en.hitDealt = false;
          }
        } else if (en.timer > 0) {
          en.timer -= dt;
          let hitWindowOpen = en.state === 'attack' && !en.hitDealt && en.timer < 0.22;
          let isKickAtk = false;
          if (en.state === 'attack' && isWarga3D) {
            const we = _ceMeta;
            isKickAtk = en.atkKind === 'kick';
            const frames = isKickAtk ? we.kick : we.punch;
            const em = isKickAtk ? we.kickMeta : we.punchMeta;
            const prog = Math.max(0, Math.min(1, 1 - (en.timer / Math.max(0.001, en.atkDur || 0.42))));
            en.atkFrame = Math.min(frames.length - 1, Math.floor(prog * frames.length));
            hitWindowOpen = !en.hitDealt && en.atkFrame >= ((em && em.impactIdx) || 3);
          }
          if (hitWindowOpen) {
            const enReach = isKickAtk ? 136 : 120;
            if (Math.abs(h.x - en.x) <= enReach) {
              en.hitDealt = true;
              const blocked = false; // v20.3.1: Shield/Tangkis removed
              const baseDmg = (cfg.enemyDmg || 11) + (isKickAtk ? 4 : 0);
              const dmg = blocked ? 3 : baseDmg;
              h.hp = Math.max(0, h.hp - dmg);
              h.state = 'hit';
              h.timer = blocked ? 0.12 : (isKickAtk ? 0.26 : 0.22);
              h.flash = 0.10;
              h.vx = en.facing * (blocked ? 85 : (isKickAtk ? 240 : 200));
              if (!blocked) brawlState.combo = 0;
              brawlState.hitstop = blocked ? 0.03 : (isKickAtk ? 0.075 : 0.055);
              brawlState.shake = blocked ? 3 : (isKickAtk ? 9 : 7);
              _sbSpawnSparks(h.x - en.facing * 10, isKickAtk ? 445 : 410, blocked ? '#74b9ff' : '#ff6b6b', blocked ? 10 : 14, en.facing, isKickAtk, false, blocked);
              _sbSpawnFloat(h.x, 305, blocked ? 'TANGKIS -3' : `-${dmg}`, blocked ? '#74b9ff' : '#ff7675', blocked ? 0.88 : 0.98);
              G.playTone(blocked ? 480 : (isKickAtk ? 92 : 105), 0.08, blocked ? 'sine' : 'sawtooth', 0.06);
              _syncBrawlHud();
              if (h.hp <= 0) finishStreetBrawl('loss');
            }
          }
          if (en.timer <= 0 && en.state !== 'ko') { en.state = 'stance'; en.atkFrame = 0; }
        } else if (en.state !== 'ko') {
          const dist = Math.abs(h.x - en.x);
          if (dist > 98) {
            en.x += en.facing * 175 * dt;
            const enWalkLen = isWarga3D ? _ceImgs.walk.length : 4;
            const enWalkStep = isWarga3D ? (enWalkLen >= 12 ? 0.055 : 0.08) : 0.11;
            en.walkTimer += dt;
            if (en.walkTimer >= enWalkStep) { en.walkTimer = 0; en.walkIdx = (en.walkIdx + 1) % Math.max(1, enWalkLen); }
            en.state = 'walk';
          } else if (en.cdAtk <= 0) {
            en.telegraph = 0.40;
            en.cdAtk = 1.25 + Math.random() * 0.65;
            en.state = 'stance';
            BrawlShaderVFX.spawnTelegraphGlint(en.x + en.facing * 22, 368);
          } else {
            en.state = 'stance';
          }
        }
        en.x += en.vx * dt;
        en.vx *= Math.pow(0.004, dt);
        en.x = Math.max(96, Math.min(1184, en.x));
      }

      // Particles, ghosts, slashes, floats
      brawlState.particles = brawlState.particles.filter((p) => {
        p.life -= rawDt; p.x += p.vx * rawDt; p.y += p.vy * rawDt; p.vy += 420 * rawDt; return p.life > 0;
      });
      brawlState.floats = brawlState.floats.filter((f) => {
        f.life -= rawDt; f.y += f.vy * rawDt; f.vy *= 0.92; return f.life > 0;
      });
      brawlState.ghosts = brawlState.ghosts.filter((g) => { g.life -= rawDt; return g.life > 0; });
      brawlState.slashes = brawlState.slashes.filter((s) => { s.life -= rawDt; return s.life > 0; });

      renderStreetBrawlCanvas();
    }

    function _drawBrawlFighter(ctx, list, walkList, idx, walkIdx, isWalk, x, footY, facing, flash, scale = 0.88) {
      const arr = isWalk && walkList.length ? walkList : list;
      const metaArr = isWalk && STREET_BRAWL_ASSETS.heroWalk ? (list === brawlState.imgs.hero ? STREET_BRAWL_ASSETS.heroWalk : STREET_BRAWL_ASSETS.enemyWalk) : (list === brawlState.imgs.hero ? STREET_BRAWL_ASSETS.hero : STREET_BRAWL_ASSETS.enemy);
      const useIdx = isWalk ? (walkIdx % arr.length) : Math.min(idx, arr.length - 1);
      const im = arr[useIdx];
      const meta = metaArr[useIdx] || { anchorX: 110, botY: 430, w: 220, h: 430 };
      if (!im) return;
      const nm = _computeBrawlNormMetrics(im, meta.anchorX, meta.botY, 1.0, arr[0] || im);
      ctx.save();
      ctx.translate(x, footY);
      ctx.scale(facing * nm.scale, nm.scale);
      ctx.drawImage(im, -nm.anchorX, -nm.botY);
      ctx.restore();
    }

    // v16.29: Normalized Bang Udin idle sprite locked to BRAWL_TARGET_HEIGHT (320px)
    function _drawBrawlHeroOutdoorIdle(ctx, x, footY, facing, flash, withBreath = true) {
      const im = brawlState.imgs.heroIdle || (typeof G.sm2dImages !== 'undefined' && G.sm2dImages.udinIdle);
      if (!im || !im.width || !im.height) return false;
      const nm = _computeBrawlNormMetrics(im, 113.0, im.height, 1.0);
      const breathSY = withBreath ? (1 + Math.sin(brawlState.time * 2.2) * 0.008) : 1;
      ctx.save();
      ctx.translate(x, footY);
      ctx.scale(facing * nm.scale, nm.scale * breathSY);
      ctx.drawImage(im, -nm.anchorX, -nm.botY);
      ctx.restore();
      return true;
    }

    // v16.29: Normalized Bang Udin 12-frame walk cycle locked to BRAWL_TARGET_HEIGHT (320px)
    function _drawBrawlHeroOutdoorWalk(ctx, walkIdx, x, footY, facing, flash) {
      const list = (brawlState.imgs.heroWalkOutdoor && brawlState.imgs.heroWalkOutdoor.length)
        ? brawlState.imgs.heroWalkOutdoor
        : (typeof G.sm2dImages !== 'undefined' && Array.isArray(G.sm2dImages.walk) ? G.sm2dImages.walk : null);
      if (!list || !list.length) return false;
      const im = list[((walkIdx % list.length) + list.length) % list.length];
      if (!im || !im.width || !im.height) return false;
      const nm = _computeBrawlNormMetrics(im, im.width * 0.5, im.height, 1.0, list[0] || im);
      ctx.save();
      ctx.translate(x, footY);
      ctx.scale(facing * nm.scale, nm.scale);
      ctx.drawImage(im, -nm.anchorX, -nm.botY);
      ctx.restore();
      return true;
    }

    // v16.17: Realistic 3-layer Battle Duel foot & cast shadow system (cached per-frame silhouette + auto shoe-sole contact detection)
    const _brawlShadowCache = new WeakMap();
    function _getBrawlShadowInfo(img, botY) {
      if (!img || !img.width || !img.height) return null;
      const cached = _brawlShadowCache.get(img);
      if (cached) return cached;

      const w = img.width;
      const h = img.height;
      const pad = 8;
      const bY = Math.max(1, Math.min(h, Math.round(botY || h)));

      // 1) Detect grounded shoe-sole spans from bottom ~6.5% strip of the sprite
      let feet = [];
      try {
        const probe = document.createElement('canvas');
        const stripH = Math.min(20, Math.max(8, Math.round(h * 0.065)));
        const stripY = Math.max(0, bY - stripH);
        probe.width = w;
        probe.height = stripH;
        const pctx = probe.getContext('2d', { willReadFrequently: true });
        pctx.drawImage(img, 0, stripY, w, stripH, 0, 0, w, stripH);
        const data = pctx.getImageData(0, 0, w, stripH).data;
        const colHasFoot = new Uint8Array(w);
        for (let x = 0; x < w; x++) {
          let hits = 0;
          for (let y = 0; y < stripH; y++) {
            if (data[(y * w + x) * 4 + 3] > 50) hits++;
          }
          if (hits >= 2) colHasFoot[x] = 1;
        }
        // Extract contiguous spans and bridge tiny <= 5px gaps inside a single shoe
        const rawSpans = [];
        let start = -1;
        for (let x = 0; x <= w; x++) {
          const on = x < w ? colHasFoot[x] : 0;
          if (on && start < 0) start = x;
          else if (!on && start >= 0) {
            rawSpans.push([start, x - 1]);
            start = -1;
          }
        }
        const merged = [];
        for (const sp of rawSpans) {
          if (merged.length && sp[0] - merged[merged.length - 1][1] <= 6) {
            merged[merged.length - 1][1] = sp[1];
          } else {
            merged.push([sp[0], sp[1]]);
          }
        }
        feet = merged
          .filter((sp) => (sp[1] - sp[0] + 1) >= 5)
          .map((sp) => ({ cx: (sp[0] + sp[1]) * 0.5, rx: Math.max(6, (sp[1] - sp[0] + 1) * 0.5) }))
          .sort((a, b) => b.rx - a.rx)
          .slice(0, 2);
      } catch (_e) {
        feet = [];
      }

      // 2) Pre-bake soft-edged vertical-fade cast shadow silhouette (0ms blur cost per frame)
      const sil = document.createElement('canvas');
      sil.width = w + pad * 2;
      sil.height = h + pad * 2;
      const sctx = sil.getContext('2d');
      sctx.save();
      try { sctx.filter = 'blur(2.2px)'; } catch (_e) {}
      sctx.drawImage(img, pad, pad);
      sctx.restore();
      sctx.globalCompositeOperation = 'source-in';
      const grad = sctx.createLinearGradient(0, bY + pad, 0, pad);
      grad.addColorStop(0.0, 'rgba(20, 15, 13, 0.94)');
      grad.addColorStop(0.42, 'rgba(20, 15, 13, 0.46)');
      grad.addColorStop(0.82, 'rgba(20, 15, 13, 0.14)');
      grad.addColorStop(1.0, 'rgba(20, 15, 13, 0.03)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, sil.width, sil.height);

      const info = { sil, pad, feet, w, h, bY };
      _brawlShadowCache.set(img, info);
      return info;
    }

    function _drawBrawlRealisticShadow(ctx, spec, footY) {
      if (!spec) return;
      const { img, x, facing, scale, anchorX, botY, extraRot = 0, isKO = false } = spec;
      const info = _getBrawlShadowInfo(img, botY);

      // KO grounded body shadow (stretched flat along the asphalt)
      if (isKO) {
        const bodyDir = -facing;
        const cx = x + bodyDir * 112;
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.translate(cx, footY + 4);
        ctx.scale(1, 20 / 138);
        const gKo = ctx.createRadialGradient(0, 0, 10, 0, 0, 138);
        gKo.addColorStop(0.0, 'rgba(18, 14, 12, 0.62)');
        gKo.addColorStop(0.60, 'rgba(20, 15, 13, 0.30)');
        gKo.addColorStop(1.0, 'rgba(20, 15, 13, 0)');
        ctx.fillStyle = gKo;
        ctx.beginPath();
        ctx.arc(0, 0, 138, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      // Layer 1: Directional Projected Silhouette Cast Shadow (upper-left afternoon sun -> down/back-right on asphalt)
      if (info && info.sil) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.34;
        ctx.translate(x, footY + 2);
        ctx.transform(1, 0, -0.58, 0.19, 0, 0);
        if (extraRot) ctx.rotate(extraRot * 0.55);
        ctx.scale(facing * scale, scale);
        ctx.drawImage(info.sil, -anchorX - info.pad, -botY - info.pad);
        ctx.restore();
      }

      // Compute screen-space shoe contact anchors from cached sole detection
      const footAnchors = (info && info.feet && info.feet.length)
        ? info.feet.map((f) => ({
            sx: x + facing * scale * (f.cx - anchorX),
            rx: Math.max(17, Math.min(44, f.rx * scale * 1.15))
          }))
        : [{ sx: x, rx: 32 }];

      let minFx = Infinity, maxFx = -Infinity, avgFx = 0;
      for (const fa of footAnchors) {
        if (fa.sx - fa.rx < minFx) minFx = fa.sx - fa.rx;
        if (fa.sx + fa.rx > maxFx) maxFx = fa.sx + fa.rx;
        avgFx += fa.sx;
      }
      avgFx /= footAnchors.length;
      const stanceHalf = Math.max(28, (maxFx - minFx) * 0.5);

      // Layer 2: Soft Ambient Occlusion Penumbra (feathered, preserves cracked asphalt grain via multiply)
      const aoRx = Math.max(58, stanceHalf + 34);
      const aoRy = 15.5;
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.translate(avgFx + 14, footY + 1);
      ctx.scale(1, aoRy / aoRx);
      const aoGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, aoRx);
      aoGrad.addColorStop(0.0, 'rgba(22, 17, 15, 0.42)');
      aoGrad.addColorStop(0.55, 'rgba(22, 17, 15, 0.16)');
      aoGrad.addColorStop(1.0, 'rgba(22, 17, 15, 0)');
      ctx.fillStyle = aoGrad;
      ctx.beginPath();
      ctx.arc(0, 0, aoRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Layer 3: Tight Under-Sole Contact Occlusion (per planted shoe; concentrates on pivot leg during high kicks)
      const isSinglePivot = footAnchors.length === 1;
      const coreAlpha = isSinglePivot ? 0.76 : 0.68;
      for (const fa of footAnchors) {
        const crx = fa.rx;
        const cry = Math.max(5.5, crx * 0.24);
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.translate(fa.sx + 2, footY + 1.2);
        ctx.scale(1, cry / crx);
        const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, crx);
        cg.addColorStop(0.0, `rgba(12, 9, 8, ${coreAlpha.toFixed(2)})`);
        cg.addColorStop(0.48, `rgba(16, 12, 11, ${(coreAlpha * 0.50).toFixed(2)})`);
        cg.addColorStop(1.0, 'rgba(16, 12, 11, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(0, 0, crx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function _resolveBrawlFallbackSpec(list, walkList, idx, walkIdx, isWalk, x, facing, scale = 0.88) {
      const arr = isWalk && walkList.length ? walkList : list;
      const metaArr = isWalk && STREET_BRAWL_ASSETS.heroWalk
        ? (list === brawlState.imgs.hero ? STREET_BRAWL_ASSETS.heroWalk : STREET_BRAWL_ASSETS.enemyWalk)
        : (list === brawlState.imgs.hero ? STREET_BRAWL_ASSETS.hero : STREET_BRAWL_ASSETS.enemy);
      if (!arr || !arr.length) return null;
      const useIdx = isWalk ? (walkIdx % arr.length) : Math.min(idx, arr.length - 1);
      const im = arr[useIdx];
      const meta = (metaArr && metaArr[useIdx]) || { anchorX: 110, botY: 430, w: 220, h: 430 };
      if (!im) return null;
      return { img: im, x, facing, scale, anchorX: meta.anchorX, botY: meta.botY, extraRot: 0, isKO: false };
    }

    function renderStreetBrawlCanvas() {
      const canvas = document.getElementById('sb-canvas');
      if (!canvas) return;
      const stage = document.getElementById('sb-stage');
      const rect = stage ? stage.getBoundingClientRect() : { width: 1280, height: 720 };
      const cssW = Math.max(320, Math.round(rect.width));
      const cssH = Math.max(240, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.round(cssW * dpr);
      const H = Math.round(cssH * dpr);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const ctx = canvas.getContext('2d');
      const sx = W / 1280;
      const sy = H / 720;

      const ox = (Math.random() - 0.5) * brawlState.shake;
      const oy = (Math.random() - 0.5) * brawlState.shake;
      const _tod = (typeof G.getStreetTimeOfDay === 'function')
        ? G.getStreetTimeOfDay()
        : (typeof getStreetTimeOfDay === 'function' ? getStreetTimeOfDay() : 'siang');
      const _t = brawlState.time || 0;

      // Primary Path: Real-Time 3D 2.5D Gang Melati Stage (Three.js GLB Hero + 3D Enemy)
      const rendered3D = brawl3DStage.render(brawlState, brawlState._lastRawDt || 0.016, _tod);
      if (rendered3D) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.scale(sx, sy);
        ctx.translate(ox, oy);

        if (window.WeatherSystem && typeof window.WeatherSystem.drawBrawlRain === 'function') {
          window.WeatherSystem.drawBrawlRain(ctx, _t);
        }

        // Crisp HiDPI floating damage numbers & callouts
        brawlState.floats.forEach((f) => {
          ctx.save();
          ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
          ctx.font = `800 ${Math.round(26 * f.scale)}px "Space Mono", "Plus Jakarta Sans", monospace`;
          ctx.textAlign = 'center';
          ctx.lineWidth = 4;
          ctx.strokeStyle = 'rgba(12, 10, 8, 0.85)';
          ctx.strokeText(f.text, f.x, f.y);
          ctx.fillStyle = f.color;
          ctx.fillText(f.text, f.x, f.y);
          ctx.restore();
        });

        if (typeof BrawlShaderVFX !== 'undefined') {
          const glDt = Math.min(0.05, Math.max(0.001, (brawlState._lastRawDt || 0.016)));
          BrawlShaderVFX.updateAndRender(glDt, ox, oy);
        }

        ctx.restore();
        return;
      }

      // Fallback Path (if WebGL is unavailable): original 2D Canvas renderer
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(sx, sy);
      ctx.translate(ox, oy);

      // v16.51: Zone-Synced Dynamic Street Fighting Arena (Parallax + DoF + ToD Lighting + Dust)
      const _bZone = (typeof G.streetMap2DState !== 'undefined' && typeof G.streetMap2DState.currentZone === 'number')
        ? G.streetMap2DState.currentZone : 0;
      const _zoneBgImg = (typeof G.sm2dImages !== 'undefined' && G.sm2dImages)
        ? (_bZone === 2 ? G.sm2dImages.zone2Bg : (_bZone === 1 ? G.sm2dImages.zone1Bg : G.sm2dImages.zone0Bg))
        : null;
      const _arenaImg = (_zoneBgImg && _zoneBgImg.complete && _zoneBgImg.naturalWidth > 0)
        ? _zoneBgImg : brawlState.imgs.bg;

      const _midX = ((brawlState.hero.x || 380) + (brawlState.enemy.x || 860)) * 0.5;
      const _fighterDist = Math.abs((brawlState.enemy.x || 860) - (brawlState.hero.x || 380));
      const _targetZoom = 1.15 + Math.max(0, Math.min(1, (420 - _fighterDist) / 340)) * 0.08;
      const _targetPanX = -((_midX - 640) * 0.22);
      if (typeof brawlState._camZoom !== 'number') brawlState._camZoom = 1.16;
      if (typeof brawlState._camPanX !== 'number') brawlState._camPanX = 0;
      brawlState._camZoom += (_targetZoom - brawlState._camZoom) * 0.09;
      brawlState._camPanX += (_targetPanX - brawlState._camPanX) * 0.11;

      // === v20.3 DEDICATED GROUNDED 2.5D GANG MELATI FIGHTING STAGE ===
      if (!window._V203_BRAWL_STAGE_IMG) {
        window._V203_BRAWL_STAGE_IMG = new Image();
        window._V203_BRAWL_STAGE_IMG.src = "./game-assets/images/img_65c22bfdab8d3c.webp";
      }
      ctx.clearRect(0, 0, 1280, 720);
      const _pan = brawlState._camPanX;
      const _stImg = window._V203_BRAWL_STAGE_IMG;
      if (_stImg && _stImg.complete && _stImg.naturalWidth > 0) {
        const _z = Math.max(1.03, Math.min(1.09, 1.03 + (brawlState._camZoom - 1.15) * 0.45));
        const _sw = 1280 * _z;
        const _sh = 720 * _z;
        const _dx = (1280 - _sw) * 0.5 + Math.max(-32, Math.min(32, _pan * 0.35));
        const _dy = (720 - _sh) * 0.62;
        ctx.drawImage(_stImg, _dx, _dy, _sw, _sh);
      } else {
        ctx.fillStyle = '#12161e';
        ctx.fillRect(0, 0, 1280, 720);
      }

      // (existing _vig vignette below keeps fighter focus crisp without hiding the live street)

      // (v16.89: fake dashed line removed — real live street asphalt shows directly beneath fighters!)

      // 4. Time-of-Day Overhead Lighting (Golden Hour Sun Shafts / Night Streetlamp Cones)
      if (_tod === 'malam') {
        ctx.fillStyle = 'rgba(10, 16, 32, 0.38)';
        ctx.fillRect(0, 0, 1280, 720);
        // Two warm streetlamp cones illuminating the fighting ring
        [340 + _pan * 0.7, 940 + _pan * 0.7].forEach((lx) => {
          const lg = ctx.createRadialGradient(lx, 120, 14, lx, 440, 360);
          lg.addColorStop(0, 'rgba(255, 226, 152, 0.30)');
          lg.addColorStop(0.55, 'rgba(255, 206, 120, 0.10)');
          lg.addColorStop(1, 'rgba(255, 200, 110, 0)');
          ctx.fillStyle = lg;
          ctx.fillRect(lx - 380, 40, 760, 620);
        });
      } else if (_tod === 'sore' || _tod === 'pagi') {
        const sunGrad = ctx.createLinearGradient(0, 0, 860, 520);
        sunGrad.addColorStop(0, _tod === 'sore' ? 'rgba(255, 156, 72, 0.22)' : 'rgba(255, 238, 178, 0.18)');
        sunGrad.addColorStop(0.55, 'rgba(255, 198, 120, 0.05)');
        sunGrad.addColorStop(1, 'rgba(255, 198, 120, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, 1280, 720);
      }

      // 5. Drifting Ambient Dust Motes / Street Atmosphere Particles
      ctx.save();
      for (let pi = 0; pi < 18; pi++) {
        const px = ((pi * 197 + _t * (16 + (pi % 4) * 7) + _pan * 1.4) % 1340 + 1340) % 1340 - 30;
        const py = 180 + ((pi * 83) % 410) + Math.sin(_t * 1.8 + pi) * 14;
        const pr = 1.4 + (pi % 3) * 0.9;
        ctx.fillStyle = _tod === 'malam'
          ? `rgba(255, 230, 150, ${0.18 + 0.14 * Math.sin(_t * 3 + pi)})`
          : `rgba(255, 246, 220, ${0.14 + 0.10 * Math.sin(_t * 2 + pi)})`;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 6. Subtle Cinematic Vignette Framing (draws eye straight to the fighters)
      const _vig = ctx.createRadialGradient(640, 360, 320, 640, 360, 760);
      _vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      _vig.addColorStop(1, 'rgba(10, 8, 6, 0.44)');
      ctx.fillStyle = _vig;
      ctx.fillRect(0, 0, 1280, 720);
      if (window.WeatherSystem && typeof window.WeatherSystem.drawBrawlRain === 'function') {
        window.WeatherSystem.drawBrawlRain(ctx, _t);
      }

      const footY = 612;
      const h = brawlState.hero;
      const hPose = h.state === 'jab' ? 1 : (h.state === 'kick' ? 2 : (h.state === 'hit' ? 3 : 0));
      const en = brawlState.enemy;
      const ePose = en.state === 'attack' ? 1 : (en.state === 'recoil' ? 2 : (en.state === 'ko' ? 3 : 0));

      // Resolve active Enemy sprite spec (used for both realistic shadow + foreground render)
      let enemySpec = null;
      let enemyIs3D = false;
      const _rCeKey = brawlState.enemyId === 'warga' ? 'wargaEnemy' : (brawlState.enemyId === 'karyawan' ? 'karyawanEnemy' : (brawlState.enemyId === 'pemulung' ? 'pemulungEnemy' : null));
      if (_rCeKey && STREET_BRAWL_ASSETS[_rCeKey] && brawlState.imgs[_rCeKey] && brawlState.imgs[_rCeKey].idle.length) {
        const weMeta = STREET_BRAWL_ASSETS[_rCeKey];
        const weImgs = brawlState.imgs[_rCeKey];
        let arrImgs = weImgs.idle, arrMeta = weMeta.idle, idx = Math.floor(brawlState.time * 3.2) % weImgs.idle.length;
        let extraRot = 0;
        if (en.state === 'walk' && weImgs.walk.length) {
          arrImgs = weImgs.walk; arrMeta = weMeta.walk; idx = en.walkIdx % weImgs.walk.length;
        } else if (en.state === 'attack') {
          const isK = en.atkKind === 'kick' && weImgs.kick.length;
          arrImgs = isK ? weImgs.kick : weImgs.punch;
          arrMeta = isK ? weMeta.kick : weMeta.punch;
          idx = Math.max(0, Math.min(arrImgs.length - 1, en.atkFrame || 0));
        } else if (en.state === 'recoil') {
          idx = 0; extraRot = -en.facing * 0.09;
        } else if (en.state === 'ko') {
          idx = 0; extraRot = -en.facing * 1.42;
        }
        const im = arrImgs[idx];
        const fm = arrMeta[idx];
        if (im && fm) {
          const eMult = brawlState.enemyId === 'warga' ? 0.98 : 1.0;
          const eNm = _computeBrawlNormMetrics(im, fm.anchorX, fm.botY, eMult, arrImgs[0] || im);
          enemySpec = {
            img: im, x: en.x, facing: en.facing, scale: eNm.scale,
            anchorX: eNm.anchorX, botY: eNm.botY, extraRot, isKO: en.state === 'ko'
          };
          enemyIs3D = true;
        }
      }
      if (!enemySpec) {
        enemySpec = _resolveBrawlFallbackSpec(brawlState.imgs.enemy, brawlState.imgs.enemyWalk, ePose, en.walkIdx, en.state === 'walk', en.x, -en.facing, 0.88);
        if (enemySpec && en.state === 'ko') enemySpec.isKO = true;
      }

      // Resolve active Hero sprite spec (used for realistic shadow)
      let heroShadowSpec = null;
      if (h.state === 'jab' || h.state === 'kick') {
        const atkImgs = h.state === 'kick' ? brawlState.imgs.mmaKick : brawlState.imgs.rightHook;
        const atkMeta = h.state === 'kick' ? STREET_BRAWL_ASSETS.mmaKick : STREET_BRAWL_ASSETS.rightHook;
        const am = _getBrawlHeroAtkMeta(h.state);
        const fIdx = (atkImgs && atkImgs.length) ? Math.max(0, Math.min(atkImgs.length - 1, h.atkFrame || 0)) : -1;
        if (fIdx >= 0 && atkImgs[fIdx] && atkMeta && atkMeta[fIdx]) {
          const aNm = _computeBrawlNormMetrics(atkImgs[fIdx], atkMeta[fIdx].anchorX, atkMeta[fIdx].botY, 1.0, atkImgs[0] || atkImgs[fIdx]);
          heroShadowSpec = {
            img: atkImgs[fIdx], x: h.x, facing: h.facing, scale: aNm.scale,
            anchorX: aNm.anchorX, botY: aNm.botY, extraRot: 0, isKO: false
          };
        }
      } else if (h.state === 'walk') {
        const wList = (brawlState.imgs.heroWalkOutdoor && brawlState.imgs.heroWalkOutdoor.length)
          ? brawlState.imgs.heroWalkOutdoor
          : (typeof G.sm2dImages !== 'undefined' && Array.isArray(G.sm2dImages.walk) ? G.sm2dImages.walk : null);
        if (wList && wList.length) {
          const wIm = wList[((h.walkIdx % wList.length) + wList.length) % wList.length];
          if (wIm && wIm.width && wIm.height) {
            const wNm = _computeBrawlNormMetrics(wIm, wIm.width * 0.5, wIm.height, 1.0, wList[0] || wIm);
            heroShadowSpec = { img: wIm, x: h.x, facing: h.facing, scale: wNm.scale, anchorX: wNm.anchorX, botY: wNm.botY, extraRot: 0, isKO: false };
          }
        }
      } else if (h.state === 'hit') {
        const imHit = brawlState.imgs.heroIdle || (typeof G.sm2dImages !== 'undefined' && G.sm2dImages.udinIdle);
        if (imHit && imHit.width && imHit.height) {
          const isGuarding = !!(brawlState.keys && brawlState.keys.guard);
          const recoilNorm = Math.max(0, Math.min(1, h.timer / (isGuarding ? 0.12 : 0.22)));
          const tilt = -h.facing * (isGuarding ? 0.045 : 0.125) * recoilNorm;
          const hNm = _computeBrawlNormMetrics(imHit, 113.0, imHit.height, 1.0);
          heroShadowSpec = {
            img: imHit, x: h.x - h.facing * (isGuarding ? 3 : 8) * recoilNorm,
            facing: h.facing, scale: hNm.scale, anchorX: hNm.anchorX, botY: hNm.botY, extraRot: tilt, isKO: false
          };
        }
      } else {
        const imIdle = brawlState.imgs.heroIdle || (typeof G.sm2dImages !== 'undefined' && G.sm2dImages.udinIdle);
        if (imIdle && imIdle.width && imIdle.height) {
          const iNm = _computeBrawlNormMetrics(imIdle, 113.0, imIdle.height, 1.0);
          heroShadowSpec = { img: imIdle, x: h.x, facing: h.facing, scale: iNm.scale, anchorX: iNm.anchorX, botY: iNm.botY, extraRot: 0, isKO: false };
        }
      }
      if (!heroShadowSpec) {
        heroShadowSpec = _resolveBrawlFallbackSpec(brawlState.imgs.hero, brawlState.imgs.heroWalk, hPose, h.walkIdx, h.state === 'walk', h.x, h.facing, 0.88);
      }

      // Ground shadows (drawn strictly on asphalt plane beneath both fighters)
      _drawBrawlRealisticShadow(ctx, enemySpec, footY);
      _drawBrawlRealisticShadow(ctx, heroShadowSpec, footY);

      // Dash afterimage ghosts
      brawlState.ghosts.forEach((g) => {
        ctx.save();
        ctx.globalAlpha = (g.life / g.maxLife) * 0.4;
        if (!_drawBrawlHeroOutdoorIdle(ctx, g.x, footY, g.facing, 0, false)) {
          _drawBrawlFighter(ctx, brawlState.imgs.hero, brawlState.imgs.heroWalk, 0, 0, false, g.x, footY, g.facing, 0, 0.88);
        }
        ctx.restore();
      });

      // Draw Enemy (normalized to BRAWL_TARGET_HEIGHT = 320, zero CSS/filter flash)
      if (enemyIs3D && enemySpec) {
        ctx.save();
        ctx.translate(enemySpec.x, footY);
        if (enemySpec.extraRot) ctx.rotate(enemySpec.extraRot);
        ctx.scale(enemySpec.facing * enemySpec.scale, enemySpec.scale);
        ctx.drawImage(enemySpec.img, -enemySpec.anchorX, -enemySpec.botY);
        ctx.restore();
      } else {
        _drawBrawlFighter(ctx, brawlState.imgs.enemy, brawlState.imgs.enemyWalk, ePose, en.walkIdx, en.state === 'walk', en.x, footY, -en.facing, 0, 0.88);
      }

      // Draw Hero (normalized to BRAWL_TARGET_HEIGHT = 320, zero CSS/filter flash)
      if ((h.state === 'jab' || h.state === 'kick')) {
        const atkImgs = h.state === 'kick' ? brawlState.imgs.mmaKick : brawlState.imgs.rightHook;
        const atkMeta = h.state === 'kick' ? STREET_BRAWL_ASSETS.mmaKick : STREET_BRAWL_ASSETS.rightHook;
        if (atkImgs && atkImgs.length && atkMeta && atkMeta.length) {
          const fIdx = Math.max(0, Math.min(atkImgs.length - 1, h.atkFrame || 0));
          const im = atkImgs[fIdx];
          const fm = atkMeta[fIdx];
          if (im && fm) {
            const aNm = _computeBrawlNormMetrics(im, fm.anchorX, fm.botY, 1.0, atkImgs[0] || im);
            ctx.save();
            ctx.translate(h.x, footY);
            ctx.scale(h.facing * aNm.scale, aNm.scale);
            ctx.drawImage(im, -aNm.anchorX, -aNm.botY);
            ctx.restore();
          } else {
            _drawBrawlFighter(ctx, brawlState.imgs.hero, brawlState.imgs.heroWalk, hPose, h.walkIdx, false, h.x, footY, h.facing, 0, 0.88);
          }
        } else {
          _drawBrawlFighter(ctx, brawlState.imgs.hero, brawlState.imgs.heroWalk, hPose, h.walkIdx, false, h.x, footY, h.facing, 0, 0.88);
        }
      } else if (h.state === 'stance') {
        if (!_drawBrawlHeroOutdoorIdle(ctx, h.x, footY, h.facing, 0, true)) {
          _drawBrawlFighter(ctx, brawlState.imgs.hero, brawlState.imgs.heroWalk, hPose, h.walkIdx, false, h.x, footY, h.facing, 0, 0.88);
        }
      } else if (h.state === 'walk') {
        if (!_drawBrawlHeroOutdoorWalk(ctx, h.walkIdx, h.x, footY, h.facing, 0)) {
          _drawBrawlFighter(ctx, brawlState.imgs.hero, brawlState.imgs.heroWalk, hPose, h.walkIdx, true, h.x, footY, h.facing, 0, 0.88);
        }
      } else if (h.state === 'hit') {
        const imHit = brawlState.imgs.heroIdle || (typeof G.sm2dImages !== 'undefined' && G.sm2dImages.udinIdle);
        if (imHit && imHit.width && imHit.height) {
          const isGuarding = !!(brawlState.keys && brawlState.keys.guard);
          const recoilNorm = Math.max(0, Math.min(1, h.timer / (isGuarding ? 0.12 : 0.22)));
          const tilt = -h.facing * (isGuarding ? 0.045 : 0.125) * recoilNorm;
          const hNm = _computeBrawlNormMetrics(imHit, 113.0, imHit.height, 1.0);
          ctx.save();
          ctx.translate(h.x - h.facing * (isGuarding ? 3 : 8) * recoilNorm, footY);
          ctx.rotate(tilt);
          ctx.scale(h.facing * hNm.scale * (1 - 0.03 * recoilNorm), hNm.scale * (1 + 0.025 * recoilNorm));
          ctx.drawImage(imHit, -hNm.anchorX, -hNm.botY);
          ctx.restore();
        } else {
          _drawBrawlHeroOutdoorIdle(ctx, h.x, footY, h.facing, 0, false);
        }
      } else {
        _drawBrawlHeroOutdoorIdle(ctx, h.x, footY, h.facing, 0, true);
      }

      // v16.29: Clean minimal damage numbers only (zero yellow '!' box, zero flat ctx.arc slashes/dots)
      brawlState.floats.forEach((f) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
        ctx.font = `800 ${Math.round(24 * f.scale)}px "Space Mono", "Plus Jakarta Sans", monospace`;
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(18, 12, 8, 0.72)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      });

      // v16.29: Render Gaya 1 WebGL GLSL Hit Particles, SDF Shockwave, FBM Mist & Anamorphic Glint
      if (typeof BrawlShaderVFX !== 'undefined') {
        const glDt = Math.min(0.05, Math.max(0.001, (brawlState._lastRawDt || 0.016)));
        BrawlShaderVFX.updateAndRender(glDt, ox, oy);
      }

      ctx.restore();
    }

    (function initV152Events() {
      const btnNy = document.getElementById('sm2d-btn-nyopet');
      const btnRi = document.getElementById('sm2d-btn-ribut');
      const pill = document.getElementById('sm2d-npc-pill');
      if (btnNy) btnNy.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = (pill && pill.dataset && pill.dataset.npcId) || streetCrimeState.selectedNpcId;
        if (id) openNyopetMiniGame(id);
      });
      if (btnRi) btnRi.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = (pill && pill.dataset && pill.dataset.npcId) || streetCrimeState.selectedNpcId;
        if (id) openStreetBrawl(id);
      });

      const nyPull = document.getElementById('ny-btn-pull');
      const nyCan = document.getElementById('ny-btn-cancel');
      if (nyPull) nyPull.addEventListener('pointerdown', (e) => { e.preventDefault(); attemptNyopetPull(); }, { passive: false });
      if (nyCan) nyCan.addEventListener('click', closeNyopetMiniGame);

      const sbFlee = document.getElementById('sb-btn-flee');
      const sbClose = document.getElementById('sb-res-close');
      if (sbFlee) sbFlee.addEventListener('click', () => finishStreetBrawl('flee'));
      if (sbClose) sbClose.addEventListener('click', closeStreetBrawlOverlay);

      // Mobile touch buttons inside brawl overlay
      document.querySelectorAll('[data-sb-key]').forEach((btn) => {
        const k = btn.getAttribute('data-sb-key');
        const ptrs = new Set();
        const apply = () => { const v = ptrs.size > 0; brawlState.keys[k] = v; btn.classList.toggle('active', v); };
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          ptrs.add(e.pointerId);
          try { btn.setPointerCapture(e.pointerId); } catch (_) {}
          apply();
        }, { passive: false });
        const rel = (e) => { if (ptrs.has(e.pointerId)) { ptrs.delete(e.pointerId); apply(); } };
        btn.addEventListener('pointerup', rel);
        btn.addEventListener('pointercancel', rel);
        btn.addEventListener('lostpointercapture', rel);
      });
      document.querySelectorAll('[data-sb-act]').forEach((btn) => {
        const act = btn.getAttribute('data-sb-act');
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (act === 'dash') tryBrawlHeroDash();
          else tryBrawlHeroAttack(act);
        });
      });

      window.addEventListener('keydown', (e) => {
        if (nyopetState.open && nyopetState.phase === 'aim' && e.code === 'Space') {
          e.preventDefault();
          attemptNyopetPull();
          return;
        }
        if (nyopetState.open && e.code === 'Escape') {
          e.preventDefault();
          closeNyopetMiniGame();
          return;
        }
        if (!brawlState.open) return;
        if (e.code === 'KeyA' || e.code === 'ArrowLeft') brawlState.keys.left = true;
        if (e.code === 'KeyD' || e.code === 'ArrowRight') brawlState.keys.right = true;
        // v20.3.1: Shield/Tangkis removed
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyL') tryBrawlHeroDash();
        if (e.code === 'KeyJ' || e.code === 'KeyZ') tryBrawlHeroAttack('jab');
        if (e.code === 'KeyK' || e.code === 'KeyX') tryBrawlHeroAttack('kick');
      });
      window.addEventListener('keyup', (e) => {
        if (e.code === 'KeyA' || e.code === 'ArrowLeft') brawlState.keys.left = false;
        if (e.code === 'KeyD' || e.code === 'ArrowRight') brawlState.keys.right = false;
        if (e.code === 'KeyS' || e.code === 'ArrowDown') brawlState.keys.guard = false;
      });
    })();

    // Live Survival Tick inside animate()
    G.simAccum = 0;
}
