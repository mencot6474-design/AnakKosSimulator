// ============================================================================
// Module: src/scenes/combat/street-brawl.js
// Street Crime (Nyopet, Heat) + Seamless 2D Outdoor Street Combat ("Gulet Jalanan")
// Separate battle arena removed — combat happens directly on Jalan Melati 2D!
// ============================================================================

import { createStreetCombat2D } from './street-combat-2d.js';
import { getZoneBgImage } from '../../config/world-zones.js';

export function initStreetBrawl(G) {
  // Register hoisted shared functions on G
  G._setStreetHeat = _setStreetHeat;
  G.closeNyopetMiniGame = closeNyopetMiniGame;
  G.handleStreetMap2DNpcClick = handleStreetMap2DNpcClick;
  G.tickNyopet = tickNyopet;
  G.tickStreetBrawl = tickStreetBrawl;

    const STREET_BRAWL_ASSETS = {"hero":[{"index":0,"w":210,"h":440,"anchorX":96.0,"botY":437,"bytes":12838,"greenHalo":0,"dataUrl":"./game-assets/images/img_46e9776056f361.webp"},{"index":1,"w":269,"h":439,"anchorX":103.0,"botY":436,"bytes":12322,"greenHalo":0,"dataUrl":"./game-assets/images/img_9854a45ff18119.webp"},{"index":2,"w":315,"h":432,"anchorX":95.0,"botY":429,"bytes":12550,"greenHalo":0,"dataUrl":"./game-assets/images/img_f67e3b412524ef.webp"},{"index":3,"w":182,"h":434,"anchorX":90.0,"botY":431,"bytes":13170,"greenHalo":0,"dataUrl":"./game-assets/images/img_faea847a5077e3.webp"}],"enemy":[{"index":0,"w":246,"h":429,"anchorX":127.0,"botY":426,"bytes":14600,"greenHalo":0,"dataUrl":"./game-assets/images/img_10845fd3ad155c.webp"},{"index":1,"w":339,"h":422,"anchorX":197.0,"botY":419,"bytes":14338,"greenHalo":0,"dataUrl":"./game-assets/images/img_a5c1ec5de55e84.webp"},{"index":2,"w":220,"h":430,"anchorX":126.0,"botY":427,"bytes":15652,"greenHalo":0,"dataUrl":"./game-assets/images/img_be5ac0384b7921.webp"},{"index":3,"w":377,"h":122,"anchorX":176.0,"botY":119,"bytes":10146,"greenHalo":0,"dataUrl":"./game-assets/images/img_a3b32a1bb8533e.webp"}],"bg":{"w":1344,"h":756,"bytes":231316,"dataUrl":"./game-assets/images/img_218843d4d81b2e.webp"},"heroWalk":[{"index":0,"w":209,"h":439,"anchorX":96.0,"botY":436,"bytes":12842,"greenHalo":0,"dataUrl":"./game-assets/images/img_f8eec10f90dd00.webp"},{"index":1,"w":167,"h":438,"anchorX":75.0,"botY":435,"bytes":12496,"greenHalo":0,"dataUrl":"./game-assets/images/img_66359653598061.webp"},{"index":2,"w":169,"h":440,"anchorX":80.0,"botY":437,"bytes":11568,"greenHalo":0,"dataUrl":"./game-assets/images/img_937c47d88738fb.webp"},{"index":3,"w":216,"h":434,"anchorX":117.0,"botY":431,"bytes":12546,"greenHalo":0,"dataUrl":"./game-assets/images/img_5fc1767833640f.webp"}],"enemyWalk":[{"index":0,"w":240,"h":420,"anchorX":124.0,"botY":417,"bytes":14134,"greenHalo":0,"dataUrl":"./game-assets/images/img_4bb4132492563c.webp"},{"index":1,"w":159,"h":425,"anchorX":93.0,"botY":422,"bytes":12706,"greenHalo":0,"dataUrl":"./game-assets/images/img_e64f6f5e597ee1.webp"},{"index":2,"w":236,"h":428,"anchorX":123.0,"botY":424,"bytes":13630,"greenHalo":0,"dataUrl":"./game-assets/images/img_1e4cec42b30ff1.webp"},{"index":3,"w":215,"h":429,"anchorX":91.0,"botY":426,"bytes":13608,"greenHalo":0,"dataUrl":"./game-assets/images/img_a65760f4dc760f.webp"}],"rightHook":[{"index":0,"w":177,"h":375,"anchorX":74.0,"botY":374,"bytes":11556,"gapBelow":0,"dataUrl":"./game-assets/images/img_fafd837986d259.webp"},{"index":1,"w":218,"h":356,"anchorX":106.0,"botY":355,"bytes":13548,"gapBelow":0,"dataUrl":"./game-assets/images/img_c44a2082988981.webp"},{"index":2,"w":272,"h":335,"anchorX":79.0,"botY":334,"bytes":12668,"gapBelow":0,"dataUrl":"./game-assets/images/img_e157994a2a646b.webp"},{"index":3,"w":198,"h":337,"anchorX":93.0,"botY":336,"bytes":12976,"gapBelow":0,"dataUrl":"./game-assets/images/img_b7cce599e94238.webp"},{"index":4,"w":242,"h":341,"anchorX":89.0,"botY":340,"bytes":13964,"gapBelow":0,"dataUrl":"./game-assets/images/img_9c840a0be8f97a.webp"},{"index":5,"w":202,"h":354,"anchorX":79.0,"botY":353,"bytes":12572,"gapBelow":0,"dataUrl":"./game-assets/images/img_bea718ff07db96.webp"},{"index":6,"w":177,"h":371,"anchorX":72.0,"botY":370,"bytes":11572,"gapBelow":0,"dataUrl":"./game-assets/images/img_aa026a14a44b91.webp"},{"index":7,"w":177,"h":375,"anchorX":74.0,"botY":374,"bytes":11598,"gapBelow":0,"dataUrl":"./game-assets/images/img_f99b892f53506e.webp"}],"mmaKick":[{"index":0,"w":218,"h":372,"anchorX":91.0,"botY":371,"bytes":13280,"gapBelow":0,"dataUrl":"./game-assets/images/img_2fa24af39d4195.webp"},{"index":1,"w":238,"h":369,"anchorX":83.0,"botY":368,"bytes":13800,"gapBelow":0,"dataUrl":"./game-assets/images/img_05420899fe51ea.webp"},{"index":2,"w":207,"h":372,"anchorX":108.0,"botY":371,"bytes":12780,"gapBelow":0,"dataUrl":"./game-assets/images/img_c680674fbdb79f.webp"},{"index":3,"w":262,"h":358,"anchorX":161.0,"botY":357,"bytes":12380,"gapBelow":0,"dataUrl":"./game-assets/images/img_781a0e7e0ad536.webp"},{"index":4,"w":298,"h":313,"anchorX":161.0,"botY":312,"bytes":11232,"gapBelow":0,"dataUrl":"./game-assets/images/img_9a1adb7a3f1a6b.webp"},{"index":5,"w":236,"h":253,"anchorX":172.0,"botY":252,"bytes":11804,"gapBelow":0,"dataUrl":"./game-assets/images/img_277a25bced1995.webp"},{"index":6,"w":168,"h":341,"anchorX":90.0,"botY":340,"bytes":10970,"gapBelow":0,"dataUrl":"./game-assets/images/img_9d44c056edf9bf.webp"},{"index":7,"w":203,"h":368,"anchorX":103.0,"botY":367,"bytes":11704,"gapBelow":0,"dataUrl":"./game-assets/images/img_3c20327913b7a7.webp"},{"index":8,"w":218,"h":372,"anchorX":91.0,"botY":371,"bytes":13280,"gapBelow":0,"dataUrl":"./game-assets/images/img_2fa24af39d4195.webp"}],"rightHookMeta":{"impactIdx":2,"dur":0.38,"cd":0.4,"scale":1.025,"srcDuration":1.1},"mmaKickMeta":{"impactIdx":4,"dur":0.52,"cd":0.55,"scale":1.025,"srcDuration":1.6667},"wargaEnemy":{"idle":[{"w":158,"h":353,"anchorX":68.0,"botY":352,"gapBelow":0,"bytes":10012,"dataUrl":"./game-assets/images/img_3cb03f34773c77.webp","index":0},{"w":158,"h":353,"anchorX":69.0,"botY":352,"gapBelow":0,"bytes":10096,"dataUrl":"./game-assets/images/img_57055f38238a45.webp","index":1},{"w":158,"h":355,"anchorX":70.0,"botY":354,"gapBelow":0,"bytes":10090,"dataUrl":"./game-assets/images/img_8c347c8db3b06d.webp","index":2},{"w":158,"h":354,"anchorX":69.0,"botY":353,"gapBelow":0,"bytes":9998,"dataUrl":"./game-assets/images/img_a1158b1964a623.webp","index":3}],"walk":[{"index":0,"w":87,"h":372,"anchorX":35.0,"botY":371,"gapBelow":0,"bytes":8212,"dataUrl":"./game-assets/images/img_4de4759bc7f7af.webp"},{"index":1,"w":134,"h":370,"anchorX":49.0,"botY":369,"gapBelow":0,"bytes":10472,"dataUrl":"./game-assets/images/img_d7a2c89b5000a6.webp"},{"index":2,"w":194,"h":363,"anchorX":75.0,"botY":362,"gapBelow":0,"bytes":11498,"dataUrl":"./game-assets/images/img_39e452df76af62.webp"},{"index":3,"w":218,"h":360,"anchorX":96.0,"botY":359,"gapBelow":0,"bytes":12016,"dataUrl":"./game-assets/images/img_ed18ef6fc5ef37.webp"},{"index":4,"w":214,"h":361,"anchorX":110.0,"botY":360,"gapBelow":0,"bytes":11824,"dataUrl":"./game-assets/images/img_312bb2bdf15d50.webp"},{"index":5,"w":176,"h":364,"anchorX":97.0,"botY":363,"gapBelow":0,"bytes":10312,"dataUrl":"./game-assets/images/img_a4f5851a5e730d.webp"},{"index":6,"w":120,"h":369,"anchorX":64.0,"botY":368,"gapBelow":0,"bytes":8984,"dataUrl":"./game-assets/images/img_2fceb7191b80db.webp"},{"index":7,"w":88,"h":371,"anchorX":35.0,"botY":370,"gapBelow":0,"bytes":7952,"dataUrl":"./game-assets/images/img_9a72172c34a231.webp"},{"index":8,"w":137,"h":369,"anchorX":46.0,"botY":368,"gapBelow":0,"bytes":10740,"dataUrl":"./game-assets/images/img_72763bc5d8385f.webp"},{"index":9,"w":188,"h":364,"anchorX":67.0,"botY":363,"gapBelow":0,"bytes":11546,"dataUrl":"./game-assets/images/img_30430426244a43.webp"},{"index":10,"w":209,"h":360,"anchorX":89.0,"botY":359,"gapBelow":0,"bytes":11884,"dataUrl":"./game-assets/images/img_7a0238ce9a9273.webp"},{"index":11,"w":208,"h":362,"anchorX":107.0,"botY":361,"gapBelow":0,"bytes":11498,"dataUrl":"./game-assets/images/img_de6eb504ad953c.webp"},{"index":12,"w":175,"h":365,"anchorX":98.0,"botY":364,"gapBelow":0,"bytes":10820,"dataUrl":"./game-assets/images/img_da894adcec313a.webp"},{"index":13,"w":124,"h":370,"anchorX":69.0,"botY":369,"gapBelow":0,"bytes":9272,"dataUrl":"./game-assets/images/img_6bd79d9eeafc92.webp"}],"punch":[{"w":150,"h":348,"anchorX":40.0,"botY":347,"gapBelow":0,"bytes":10992,"dataUrl":"./game-assets/images/img_694110ce13d152.webp","index":0},{"w":159,"h":338,"anchorX":39.0,"botY":337,"gapBelow":0,"bytes":11034,"dataUrl":"./game-assets/images/img_7d148d37fd92ec.webp","index":1},{"w":154,"h":338,"anchorX":46.0,"botY":337,"gapBelow":0,"bytes":10244,"dataUrl":"./game-assets/images/img_8019a6b2679634.webp","index":2},{"w":200,"h":339,"anchorX":42.0,"botY":338,"gapBelow":0,"bytes":10580,"dataUrl":"./game-assets/images/img_0a8cbcdf069f26.webp","index":3},{"w":184,"h":339,"anchorX":43.0,"botY":338,"gapBelow":0,"bytes":10410,"dataUrl":"./game-assets/images/img_2620a2a1bc327b.webp","index":4},{"w":187,"h":344,"anchorX":46.0,"botY":343,"gapBelow":0,"bytes":11028,"dataUrl":"./game-assets/images/img_b603d683b17917.webp","index":5},{"w":160,"h":347,"anchorX":44.0,"botY":346,"gapBelow":0,"bytes":10960,"dataUrl":"./game-assets/images/img_eee7eabeb95e25.webp","index":6},{"w":150,"h":348,"anchorX":40.0,"botY":347,"gapBelow":0,"bytes":10990,"dataUrl":"./game-assets/images/img_ba86a934d864e1.webp","index":7}],"kick":[{"w":203,"h":350,"anchorX":85.0,"botY":349,"gapBelow":0,"bytes":11160,"dataUrl":"./game-assets/images/img_9e06d390a94488.webp","index":0},{"w":216,"h":348,"anchorX":77.0,"botY":347,"gapBelow":0,"bytes":11560,"dataUrl":"./game-assets/images/img_249dc68829a8fc.webp","index":1},{"w":191,"h":348,"anchorX":102.0,"botY":347,"gapBelow":0,"bytes":11206,"dataUrl":"./game-assets/images/img_e199bd4464ba67.webp","index":2},{"w":236,"h":347,"anchorX":137.0,"botY":346,"gapBelow":0,"bytes":11240,"dataUrl":"./game-assets/images/img_ee124e87e8cc9f.webp","index":3},{"w":276,"h":305,"anchorX":137.0,"botY":304,"gapBelow":0,"bytes":9976,"dataUrl":"./game-assets/images/img_697b35e6764b92.webp","index":4},{"w":211,"h":250,"anchorX":149.0,"botY":249,"gapBelow":0,"bytes":9594,"dataUrl":"./game-assets/images/img_2db733c4afecae.webp","index":5},{"w":153,"h":323,"anchorX":78.0,"botY":322,"gapBelow":0,"bytes":9028,"dataUrl":"./game-assets/images/img_8629736a77d8fc.webp","index":6},{"w":190,"h":346,"anchorX":97.0,"botY":345,"gapBelow":0,"bytes":9682,"dataUrl":"./game-assets/images/img_fb4b827e30ba29.webp","index":7},{"w":203,"h":350,"anchorX":85.0,"botY":349,"gapBelow":0,"bytes":11144,"dataUrl":"./game-assets/images/img_bfc47edf68d406.webp","index":8}],"punchMeta":{"impactIdx":3,"dur":0.42,"scale":1.0,"srcDuration":1.0},"kickMeta":{"impactIdx":4,"dur":0.56,"scale":1.0,"srcDuration":1.6667},"scale":1.0},"karyawanEnemy":{"idle":[{"w":171,"h":359,"anchorX":74.0,"botY":358,"gapBelow":0,"bytes":10874,"dataUrl":"./game-assets/images/img_5f85ed0ddfa60a.webp","index":0},{"w":171,"h":360,"anchorX":75.0,"botY":359,"gapBelow":0,"bytes":10702,"dataUrl":"./game-assets/images/img_1d1fb234d0f05b.webp","index":1},{"w":171,"h":361,"anchorX":76.0,"botY":360,"gapBelow":0,"bytes":10758,"dataUrl":"./game-assets/images/img_c731841ddf2ca9.webp","index":2},{"w":171,"h":360,"anchorX":75.0,"botY":359,"gapBelow":0,"bytes":10756,"dataUrl":"./game-assets/images/img_902458abcf4059.webp","index":3}],"walk":[{"index":0,"w":87,"h":378,"anchorX":34.0,"botY":377,"gapBelow":0,"bytes":8278,"dataUrl":"./game-assets/images/img_0b2c9ce07a8111.webp"},{"index":1,"w":139,"h":375,"anchorX":52.0,"botY":374,"gapBelow":0,"bytes":10560,"dataUrl":"./game-assets/images/img_d0674712442ff7.webp"},{"index":2,"w":205,"h":368,"anchorX":81.0,"botY":367,"gapBelow":0,"bytes":12036,"dataUrl":"./game-assets/images/img_1e6b4f7d5e198e.webp"},{"index":3,"w":233,"h":365,"anchorX":105.0,"botY":364,"gapBelow":0,"bytes":12530,"dataUrl":"./game-assets/images/img_a8c2d0ac60504e.webp"},{"index":4,"w":227,"h":366,"anchorX":119.0,"botY":365,"gapBelow":0,"bytes":12372,"dataUrl":"./game-assets/images/img_f1d8ed133f68e8.webp"},{"index":5,"w":186,"h":370,"anchorX":104.0,"botY":369,"gapBelow":0,"bytes":10628,"dataUrl":"./game-assets/images/img_a2c888607d64b0.webp"},{"index":6,"w":127,"h":375,"anchorX":70.0,"botY":374,"gapBelow":0,"bytes":9084,"dataUrl":"./game-assets/images/img_7c3e71bddd4715.webp"},{"index":7,"w":87,"h":377,"anchorX":33.0,"botY":376,"gapBelow":0,"bytes":8326,"dataUrl":"./game-assets/images/img_8616f661977c31.webp"},{"index":8,"w":144,"h":374,"anchorX":50.0,"botY":373,"gapBelow":0,"bytes":10904,"dataUrl":"./game-assets/images/img_1c8be823e883aa.webp"},{"index":9,"w":200,"h":369,"anchorX":73.0,"botY":368,"gapBelow":0,"bytes":12138,"dataUrl":"./game-assets/images/img_ae43a7c3220398.webp"},{"index":10,"w":225,"h":365,"anchorX":99.0,"botY":364,"gapBelow":0,"bytes":12242,"dataUrl":"./game-assets/images/img_d53cbb1c8cc2a0.webp"},{"index":11,"w":221,"h":367,"anchorX":116.0,"botY":366,"gapBelow":0,"bytes":12168,"dataUrl":"./game-assets/images/img_99c4c2cd1138a1.webp"},{"index":12,"w":183,"h":371,"anchorX":104.0,"botY":370,"gapBelow":0,"bytes":11412,"dataUrl":"./game-assets/images/img_657c1d736f9d2b.webp"},{"index":13,"w":131,"h":376,"anchorX":75.0,"botY":375,"gapBelow":0,"bytes":9656,"dataUrl":"./game-assets/images/img_76704ce3ed8299.webp"}],"punch":[{"w":151,"h":351,"anchorX":60.0,"botY":350,"gapBelow":0,"bytes":10908,"dataUrl":"./game-assets/images/img_e09f1d1f273510.webp","index":0},{"w":158,"h":349,"anchorX":65.0,"botY":348,"gapBelow":0,"bytes":11606,"dataUrl":"./game-assets/images/img_74d6798af4ab54.webp","index":1},{"w":219,"h":347,"anchorX":74.0,"botY":346,"gapBelow":0,"bytes":11680,"dataUrl":"./game-assets/images/img_25e3742fd9bf72.webp","index":2},{"w":252,"h":347,"anchorX":71.0,"botY":346,"gapBelow":0,"bytes":11860,"dataUrl":"./game-assets/images/img_6c1bae9dbf8306.webp","index":3},{"w":240,"h":349,"anchorX":71.0,"botY":348,"gapBelow":0,"bytes":11636,"dataUrl":"./game-assets/images/img_b35eb5295d9c70.webp","index":4},{"w":191,"h":352,"anchorX":69.0,"botY":351,"gapBelow":0,"bytes":11950,"dataUrl":"./game-assets/images/img_7c54522b188ff6.webp","index":5},{"w":157,"h":353,"anchorX":64.0,"botY":352,"gapBelow":0,"bytes":11206,"dataUrl":"./game-assets/images/img_658c89e2920e98.webp","index":6},{"w":151,"h":351,"anchorX":60.0,"botY":350,"gapBelow":0,"bytes":10908,"dataUrl":"./game-assets/images/img_cbb19582eead38.webp","index":7}],"kick":[{"w":213,"h":357,"anchorX":93.0,"botY":356,"gapBelow":0,"bytes":11862,"dataUrl":"./game-assets/images/img_aabf0ccb3f21c2.webp","index":0},{"w":231,"h":355,"anchorX":85.0,"botY":354,"gapBelow":0,"bytes":12468,"dataUrl":"./game-assets/images/img_53dd600a4a577e.webp","index":1},{"w":204,"h":355,"anchorX":112.0,"botY":354,"gapBelow":0,"bytes":11834,"dataUrl":"./game-assets/images/img_fddbc5a2431b01.webp","index":2},{"w":238,"h":361,"anchorX":135.0,"botY":360,"gapBelow":0,"bytes":11994,"dataUrl":"./game-assets/images/img_fbc251cb37cc1e.webp","index":3},{"w":283,"h":321,"anchorX":136.0,"botY":320,"gapBelow":0,"bytes":10852,"dataUrl":"./game-assets/images/img_29e12b5fc7761d.webp","index":4},{"w":217,"h":260,"anchorX":150.0,"botY":259,"gapBelow":0,"bytes":9744,"dataUrl":"./game-assets/images/img_05d418d66577b7.webp","index":5},{"w":161,"h":330,"anchorX":79.0,"botY":329,"gapBelow":0,"bytes":9598,"dataUrl":"./game-assets/images/img_b804faf60186d1.webp","index":6},{"w":202,"h":352,"anchorX":107.0,"botY":351,"gapBelow":0,"bytes":10696,"dataUrl":"./game-assets/images/img_d818873e7e03dd.webp","index":7},{"w":213,"h":357,"anchorX":93.0,"botY":356,"gapBelow":0,"bytes":11872,"dataUrl":"./game-assets/images/img_d9354274543f2e.webp","index":8}],"punchMeta":{"impactIdx":3,"dur":0.4,"scale":1.0,"srcDuration":0.8667},"kickMeta":{"impactIdx":4,"dur":0.54,"scale":1.0,"srcDuration":1.6667},"scale":1.0},"pemulungEnemy":{"idle":[{"w":175,"h":355,"anchorX":75.0,"botY":354,"gapBelow":0,"bytes":11736,"dataUrl":"./game-assets/images/img_8b2ae434430ba4.webp","index":0},{"w":175,"h":356,"anchorX":76.0,"botY":355,"gapBelow":0,"bytes":11566,"dataUrl":"./game-assets/images/img_9f17f61ca895a5.webp","index":1},{"w":175,"h":357,"anchorX":77.0,"botY":356,"gapBelow":0,"bytes":11984,"dataUrl":"./game-assets/images/img_33bf25ec0f4869.webp","index":2},{"w":175,"h":356,"anchorX":76.0,"botY":355,"gapBelow":0,"bytes":11608,"dataUrl":"./game-assets/images/img_003478fd5a54a7.webp","index":3}],"walk":[{"index":0,"w":111,"h":378,"anchorX":56.0,"botY":377,"gapBelow":0,"bytes":9640,"dataUrl":"./game-assets/images/img_32db1e6ed7d733.webp"},{"index":1,"w":105,"h":377,"anchorX":42.0,"botY":376,"gapBelow":0,"bytes":9236,"dataUrl":"./game-assets/images/img_c73f17b9e4c490.webp"},{"index":2,"w":164,"h":375,"anchorX":64.0,"botY":374,"gapBelow":0,"bytes":11552,"dataUrl":"./game-assets/images/img_3268ab72279a08.webp"},{"index":3,"w":205,"h":370,"anchorX":86.0,"botY":369,"gapBelow":0,"bytes":12306,"dataUrl":"./game-assets/images/img_bd952fc659abb6.webp"},{"index":4,"w":217,"h":369,"anchorX":106.0,"botY":368,"gapBelow":0,"bytes":13130,"dataUrl":"./game-assets/images/img_f492479f433516.webp"},{"index":5,"w":199,"h":371,"anchorX":108.0,"botY":370,"gapBelow":0,"bytes":12728,"dataUrl":"./game-assets/images/img_8ddfa8bae86024.webp"},{"index":6,"w":172,"h":373,"anchorX":87.0,"botY":372,"gapBelow":0,"bytes":11428,"dataUrl":"./game-assets/images/img_33a6c8bc6d0aa7.webp"},{"index":7,"w":130,"h":376,"anchorX":55.0,"botY":375,"gapBelow":0,"bytes":10166,"dataUrl":"./game-assets/images/img_cfce82125ea07c.webp"},{"index":8,"w":109,"h":377,"anchorX":41.0,"botY":376,"gapBelow":0,"bytes":9684,"dataUrl":"./game-assets/images/img_f0abe653b9fc0b.webp"},{"index":9,"w":177,"h":376,"anchorX":59.0,"botY":375,"gapBelow":0,"bytes":11874,"dataUrl":"./game-assets/images/img_36937b218ef69b.webp"},{"index":10,"w":206,"h":370,"anchorX":81.0,"botY":369,"gapBelow":0,"bytes":12414,"dataUrl":"./game-assets/images/img_0e923dbb8573e9.webp"},{"index":11,"w":209,"h":370,"anchorX":99.0,"botY":369,"gapBelow":0,"bytes":12772,"dataUrl":"./game-assets/images/img_115d777138baf2.webp"},{"index":12,"w":193,"h":371,"anchorX":101.0,"botY":370,"gapBelow":0,"bytes":12306,"dataUrl":"./game-assets/images/img_32c6875fc7ccf8.webp"},{"index":13,"w":165,"h":374,"anchorX":85.0,"botY":373,"gapBelow":0,"bytes":11514,"dataUrl":"./game-assets/images/img_4c9e86d3a0f61b.webp"}],"punch":[{"w":158,"h":344,"anchorX":63.0,"botY":343,"gapBelow":0,"bytes":11624,"dataUrl":"./game-assets/images/img_f48972f9ffeb87.webp","index":0},{"w":156,"h":342,"anchorX":66.0,"botY":341,"gapBelow":0,"bytes":12140,"dataUrl":"./game-assets/images/img_cbde4614e4448d.webp","index":1},{"w":215,"h":342,"anchorX":71.0,"botY":341,"gapBelow":0,"bytes":11860,"dataUrl":"./game-assets/images/img_8a30ededd59d46.webp","index":2},{"w":244,"h":342,"anchorX":68.0,"botY":341,"gapBelow":0,"bytes":11624,"dataUrl":"./game-assets/images/img_073cf222c01e77.webp","index":3},{"w":234,"h":343,"anchorX":68.0,"botY":342,"gapBelow":0,"bytes":11564,"dataUrl":"./game-assets/images/img_2eba04a37dcb79.webp","index":4},{"w":186,"h":345,"anchorX":67.0,"botY":344,"gapBelow":0,"bytes":12254,"dataUrl":"./game-assets/images/img_b05dfe3fd82907.webp","index":5},{"w":155,"h":346,"anchorX":66.0,"botY":345,"gapBelow":0,"bytes":12252,"dataUrl":"./game-assets/images/img_3eccbd9123c76f.webp","index":6},{"w":158,"h":344,"anchorX":63.0,"botY":343,"gapBelow":0,"bytes":11620,"dataUrl":"./game-assets/images/img_9529be57296682.webp","index":7}],"kick":[{"w":214,"h":351,"anchorX":92.0,"botY":350,"gapBelow":0,"bytes":12448,"dataUrl":"./game-assets/images/img_b3f9e1cc89f7dd.webp","index":0},{"w":233,"h":351,"anchorX":83.0,"botY":350,"gapBelow":0,"bytes":13136,"dataUrl":"./game-assets/images/img_e2ddade21794c0.webp","index":1},{"w":202,"h":354,"anchorX":108.0,"botY":353,"gapBelow":0,"bytes":12412,"dataUrl":"./game-assets/images/img_208563555051bb.webp","index":2},{"w":243,"h":359,"anchorX":138.0,"botY":358,"gapBelow":0,"bytes":12200,"dataUrl":"./game-assets/images/img_f51e8354338fc3.webp","index":3},{"w":280,"h":313,"anchorX":138.0,"botY":312,"gapBelow":0,"bytes":10168,"dataUrl":"./game-assets/images/img_36f67097d3ac4a.webp","index":4},{"w":218,"h":252,"anchorX":153.0,"botY":251,"gapBelow":0,"bytes":11050,"dataUrl":"./game-assets/images/img_9f2c6c5f362b3f.webp","index":5},{"w":164,"h":322,"anchorX":83.0,"botY":321,"gapBelow":0,"bytes":10070,"dataUrl":"./game-assets/images/img_7c7b397ae1abb0.webp","index":6},{"w":201,"h":348,"anchorX":103.0,"botY":347,"gapBelow":0,"bytes":11474,"dataUrl":"./game-assets/images/img_a2375a8ec425cf.webp","index":7},{"w":214,"h":351,"anchorX":92.0,"botY":350,"gapBelow":0,"bytes":12472,"dataUrl":"./game-assets/images/img_dc3ba98a7399e2.webp","index":8}],"punchMeta":{"impactIdx":3,"dur":0.4,"scale":1.0,"srcDuration":0.8667},"kickMeta":{"impactIdx":4,"dur":0.54,"scale":1.0,"srcDuration":1.6667},"scale":1.0}}; G.STREET_BRAWL_ASSETS = STREET_BRAWL_ASSETS;
    STREET_BRAWL_ASSETS._udinOrigRightHook = STREET_BRAWL_ASSETS.rightHook;
    STREET_BRAWL_ASSETS._udinOrigMmaKick = STREET_BRAWL_ASSETS.mmaKick;
    STREET_BRAWL_ASSETS._udinOrigRightHookMeta = STREET_BRAWL_ASSETS.rightHookMeta;
    STREET_BRAWL_ASSETS._udinOrigMmaKickMeta = STREET_BRAWL_ASSETS.mmaKickMeta;
      const V189_SAWIT_BRAWL_ASSETS = {"rightHook": [{"index": 0, "w": 100, "h": 256, "anchorX": 50.0, "botY": 254, "dataUrl": "./game-assets/images/img_7e7792323c4db2.webp"}, {"index": 1, "w": 94, "h": 268, "anchorX": 47.0, "botY": 268, "dataUrl": "./game-assets/images/img_7dfe9bbccab085.webp"}, {"index": 2, "w": 132, "h": 259, "anchorX": 66.0, "botY": 259, "dataUrl": "./game-assets/images/img_9149b6fb52e318.webp"}, {"index": 3, "w": 137, "h": 248, "anchorX": 68.5, "botY": 246, "dataUrl": "./game-assets/images/img_776d6d0664b85b.webp"}, {"index": 4, "w": 155, "h": 344, "anchorX": 77.5, "botY": 344, "dataUrl": "./game-assets/images/img_659a57436c9336.webp"}, {"index": 5, "w": 157, "h": 358, "anchorX": 78.5, "botY": 358, "dataUrl": "./game-assets/images/img_9178ce2b367aa6.webp"}, {"index": 6, "w": 166, "h": 358, "anchorX": 83.0, "botY": 358, "dataUrl": "./game-assets/images/img_1ffa0614090f1b.webp"}, {"index": 7, "w": 176, "h": 349, "anchorX": 88.0, "botY": 349, "dataUrl": "./game-assets/images/img_792077600dd6ff.webp"}, {"index": 8, "w": 172, "h": 284, "anchorX": 86.0, "botY": 284, "dataUrl": "./game-assets/images/img_f1abb06f7692a1.webp"}, {"index": 9, "w": 172, "h": 201, "anchorX": 86.0, "botY": 200, "dataUrl": "./game-assets/images/img_cf2c6aa494d0f0.webp"}, {"index": 10, "w": 188, "h": 119, "anchorX": 94.0, "botY": 108, "dataUrl": "./game-assets/images/img_5de0f19f100140.webp"}, {"index": 11, "w": 199, "h": 114, "anchorX": 99.5, "botY": 103, "dataUrl": "./game-assets/images/img_33d6c239ce5a97.webp"}, {"index": 12, "w": 194, "h": 112, "anchorX": 97.0, "botY": 102, "dataUrl": "./game-assets/images/img_e14e0cc8d59c18.webp"}, {"index": 13, "w": 187, "h": 122, "anchorX": 93.5, "botY": 112, "dataUrl": "./game-assets/images/img_9b37039170594d.webp"}, {"index": 14, "w": 202, "h": 170, "anchorX": 101.0, "botY": 170, "dataUrl": "./game-assets/images/img_c672b21c7b33e9.webp"}, {"index": 15, "w": 234, "h": 211, "anchorX": 117.0, "botY": 210, "dataUrl": "./game-assets/images/img_cd743b2f067fd3.webp"}], "mmaKick": [{"index": 0, "w": 186, "h": 272, "anchorX": 93.0, "botY": 272, "dataUrl": "./game-assets/images/img_de94d4cbae17b4.webp"}, {"index": 1, "w": 142, "h": 272, "anchorX": 71.0, "botY": 272, "dataUrl": "./game-assets/images/img_d2a51ce7f1f4e0.webp"}, {"index": 2, "w": 188, "h": 272, "anchorX": 94.0, "botY": 272, "dataUrl": "./game-assets/images/img_2e79ff36d405b9.webp"}, {"index": 3, "w": 141, "h": 272, "anchorX": 70.5, "botY": 272, "dataUrl": "./game-assets/images/img_58ad774417100b.webp"}, {"index": 4, "w": 177, "h": 272, "anchorX": 88.5, "botY": 272, "dataUrl": "./game-assets/images/img_30cab44e01ba67.webp"}, {"index": 5, "w": 160, "h": 272, "anchorX": 80.0, "botY": 272, "dataUrl": "./game-assets/images/img_b3ea1958cc93ec.webp"}, {"index": 6, "w": 154, "h": 272, "anchorX": 77.0, "botY": 272, "dataUrl": "./game-assets/images/img_24a17940f4e858.webp"}, {"index": 7, "w": 173, "h": 272, "anchorX": 86.5, "botY": 272, "dataUrl": "./game-assets/images/img_90249576554245.webp"}, {"index": 8, "w": 177, "h": 272, "anchorX": 88.5, "botY": 272, "dataUrl": "./game-assets/images/img_da944197924ec0.webp"}, {"index": 9, "w": 160, "h": 272, "anchorX": 80.0, "botY": 272, "dataUrl": "./game-assets/images/img_3d5b4d4b6a698c.webp"}, {"index": 10, "w": 154, "h": 272, "anchorX": 77.0, "botY": 272, "dataUrl": "./game-assets/images/img_4b464ff2a55b35.webp"}, {"index": 11, "w": 173, "h": 272, "anchorX": 86.5, "botY": 272, "dataUrl": "./game-assets/images/img_6f7ab3f1334411.webp"}, {"index": 12, "w": 145, "h": 272, "anchorX": 72.5, "botY": 272, "dataUrl": "./game-assets/images/img_f72abf35e2d1d6.webp"}, {"index": 13, "w": 183, "h": 272, "anchorX": 91.5, "botY": 272, "dataUrl": "./game-assets/images/img_f79acd24f0fa57.webp"}, {"index": 14, "w": 144, "h": 272, "anchorX": 72.0, "botY": 272, "dataUrl": "./game-assets/images/img_49fe3fa4b7e1f8.webp"}, {"index": 15, "w": 186, "h": 272, "anchorX": 93.0, "botY": 272, "dataUrl": "./game-assets/images/img_1327a53f718e3b.webp"}]};
      const V202_OWI_BRAWL_ASSETS = {"rightHook": [{"index": 0, "w": 92, "h": 260, "anchorX": 46.0, "botY": 257, "dataUrl": "./game-assets/images/img_ae70e49453d215.webp"}, {"index": 1, "w": 92, "h": 248, "anchorX": 46.0, "botY": 264, "dataUrl": "./game-assets/images/img_669b3e78750e1c.webp"}, {"index": 2, "w": 156, "h": 247, "anchorX": 78.0, "botY": 262, "dataUrl": "./game-assets/images/img_d675da28420689.webp"}, {"index": 3, "w": 140, "h": 251, "anchorX": 70.0, "botY": 247, "dataUrl": "./game-assets/images/img_c789f105ad1931.webp"}, {"index": 4, "w": 156, "h": 284, "anchorX": 78.0, "botY": 300, "dataUrl": "./game-assets/images/img_c8c5e021f384e4.webp"}, {"index": 5, "w": 160, "h": 235, "anchorX": 80.0, "botY": 251, "dataUrl": "./game-assets/images/img_0a720b9edd3edf.webp"}, {"index": 6, "w": 150, "h": 223, "anchorX": 75.0, "botY": 239, "dataUrl": "./game-assets/images/img_9a65967aea7ede.webp"}, {"index": 7, "w": 184, "h": 250, "anchorX": 92.0, "botY": 266, "dataUrl": "./game-assets/images/img_eb081453a80c2b.webp"}, {"index": 8, "w": 158, "h": 259, "anchorX": 79.0, "botY": 275, "dataUrl": "./game-assets/images/img_b8f598b21657d4.webp"}, {"index": 9, "w": 162, "h": 202, "anchorX": 81.0, "botY": 199, "dataUrl": "./game-assets/images/img_1744d554376d85.webp"}, {"index": 10, "w": 174, "h": 135, "anchorX": 87.0, "botY": 124, "dataUrl": "./game-assets/images/img_50a12bf1fefbed.webp"}, {"index": 11, "w": 188, "h": 126, "anchorX": 94.0, "botY": 111, "dataUrl": "./game-assets/images/img_7743d6f6a36db9.webp"}, {"index": 12, "w": 183, "h": 124, "anchorX": 91.5, "botY": 111, "dataUrl": "./game-assets/images/img_78f0830d5cfda8.webp"}, {"index": 13, "w": 176, "h": 129, "anchorX": 88.0, "botY": 122, "dataUrl": "./game-assets/images/img_182525cf08773c.webp"}, {"index": 14, "w": 192, "h": 182, "anchorX": 96.0, "botY": 180, "dataUrl": "./game-assets/images/img_09651d3cbd82c8.webp"}, {"index": 15, "w": 226, "h": 218, "anchorX": 113.0, "botY": 215, "dataUrl": "./game-assets/images/img_c5c36326627a6b.webp"}], "mmaKick": [{"index": 0, "w": 204, "h": 230, "anchorX": 102.0, "botY": 246, "dataUrl": "./game-assets/images/img_c4ee7ecc229513.webp"}, {"index": 1, "w": 136, "h": 230, "anchorX": 68.0, "botY": 246, "dataUrl": "./game-assets/images/img_bbda4534ee0af4.webp"}, {"index": 2, "w": 198, "h": 230, "anchorX": 99.0, "botY": 246, "dataUrl": "./game-assets/images/img_363c5e98be691a.webp"}, {"index": 3, "w": 153, "h": 230, "anchorX": 76.5, "botY": 246, "dataUrl": "./game-assets/images/img_5ad6b7222ac04b.webp"}, {"index": 4, "w": 180, "h": 230, "anchorX": 90.0, "botY": 246, "dataUrl": "./game-assets/images/img_22b36a0b020296.webp"}, {"index": 5, "w": 136, "h": 230, "anchorX": 68.0, "botY": 246, "dataUrl": "./game-assets/images/img_ca8da80c286eac.webp"}, {"index": 6, "w": 198, "h": 230, "anchorX": 99.0, "botY": 246, "dataUrl": "./game-assets/images/img_fdbdd5c9d8c1f2.webp"}, {"index": 7, "w": 153, "h": 230, "anchorX": 76.5, "botY": 246, "dataUrl": "./game-assets/images/img_3377b19a1772a2.webp"}, {"index": 8, "w": 180, "h": 230, "anchorX": 90.0, "botY": 246, "dataUrl": "./game-assets/images/img_d3aa152a1fbe1e.webp"}, {"index": 9, "w": 166, "h": 230, "anchorX": 83.0, "botY": 246, "dataUrl": "./game-assets/images/img_288a495d835757.webp"}, {"index": 10, "w": 148, "h": 230, "anchorX": 74.0, "botY": 246, "dataUrl": "./game-assets/images/img_f8489819182736.webp"}, {"index": 11, "w": 181, "h": 230, "anchorX": 90.5, "botY": 246, "dataUrl": "./game-assets/images/img_eba37fda187c36.webp"}, {"index": 12, "w": 142, "h": 230, "anchorX": 71.0, "botY": 246, "dataUrl": "./game-assets/images/img_172d00a3ed2ef3.webp"}, {"index": 13, "w": 194, "h": 230, "anchorX": 97.0, "botY": 246, "dataUrl": "./game-assets/images/img_c0d5417daf45c9.webp"}, {"index": 14, "w": 142, "h": 230, "anchorX": 71.0, "botY": 246, "dataUrl": "./game-assets/images/img_a7dc390c1b3f78.webp"}, {"index": 15, "w": 202, "h": 230, "anchorX": 101.0, "botY": 246, "dataUrl": "./game-assets/images/img_4a67faab94e3cf.webp"}]};
    STREET_BRAWL_ASSETS._sawitRightHook = V189_SAWIT_BRAWL_ASSETS.rightHook;
    STREET_BRAWL_ASSETS._sawitMmaKick = V189_SAWIT_BRAWL_ASSETS.mmaKick;
    STREET_BRAWL_ASSETS._owiRightHook = V202_OWI_BRAWL_ASSETS.rightHook;
    STREET_BRAWL_ASSETS._owiMmaKick = V202_OWI_BRAWL_ASSETS.mmaKick;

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

    // Compatibility shim (separate arena removed; combat is live inside 2D street)
    const brawlState = {
      open: false,
      finished: false,
      enemyId: 'warga',
      enemyLabel: 'Warga Lokal',
      enemyLoot: 15000,
      keys: { left: false, right: false, guard: false },
      imgs: {
        hero: [], enemy: [], heroWalk: [], enemyWalk: [],
        rightHook: [], mmaKick: [], heroIdle: null, heroWalkOutdoor: [],
        wargaEnemy: { idle: [], walk: [], punch: [], kick: [] },
        karyawanEnemy: { idle: [], walk: [], punch: [], kick: [] },
        pemulungEnemy: { idle: [], walk: [], punch: [], kick: [] },
        bg: null, loaded: false
      }
    }; G.brawlState = brawlState;

    const streetCombat = createStreetCombat2D(G, {
      NPC_INTERACT_CONFIG,
      STREET_BRAWL_ASSETS,
      streetCrimeState,
      setStreetHeat: _setStreetHeat,
      showNpcBubble: _showNpcBubble,
      closeNyopetMiniGame
    });
    G.streetCombat = streetCombat;
    window.StreetCombat = streetCombat;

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
        pill.className = 'v19-seg-item v19-heat-seg' + (h >= 3 ? ' is-hot danger' : (h >= 2 ? ' is-warm hot' : (h === 1 ? ' is-warm' : '')));
        pill.title = h === 0 ? 'Heat: Aman' : `Heat ${h}/3`;
      }
      if (txt) {
        txt.textContent = h === 0 ? 'Aman' : (h === 1 ? 'Waspada 1/3' : (h === 2 ? 'Dicari 2/3' : 'Panas 3/3'));
      }
      for (let i = 1; i <= 3; i++) {
        const d = document.getElementById('sm2d-hd-' + i);
        if (!d) continue;
        d.className = 'sm2d-heat-dot' + (i <= h ? (` on on-${h}`) : '');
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
      const z = G.streetMap2DState.currentZone;
      const activeFullBg = getZoneBgImage(G, z);
      let sidewalkBaseY;
      if (activeFullBg && activeFullBg.width && activeFullBg.height) {
        const bgScale = Math.max(W / activeFullBg.width, H / activeFullBg.height);
        const bgH = activeFullBg.height * bgScale;
        sidewalkBaseY = (H - bgH) + bgH * 0.768;
      } else {
        const groundH = Math.max(115, Math.min(180, H * 0.22));
        sidewalkBaseY = H - groundH + groundH * 0.20;
      }
      const scaleFactor = W / G.SM2D_PANEL_W;

      const npcs = _getActiveZoneNpcs();

      // Update floating speech bubble position cleanly above head & mini HP bar (tracks combat camera zoom!)
      if (bubEl) {
        const bNpc = streetCrimeState.bubbleTimer > 0 ? npcs.find((n) => n.id === streetCrimeState.bubbleNpcId) : null;
        if (bNpc) {
          const bScale = streetCombat.getBattleScale();
          const rawSX = (bNpc.x / G.SM2D_PANEL_W) * W;
          const rawSY = sidewalkBaseY - (bNpc.hBase * bScale + 44) * scaleFactor;
          const pt = streetCombat.worldToScreen(rawSX, rawSY, W, H);
          bubEl.textContent = streetCrimeState.bubbleText;
          bubEl.className = 'show ' + (streetCrimeState.bubbleKind === 'alert' ? 'alert' : 'friendly');
          bubEl.style.left = `${Math.max(70, Math.min(W - 70, pt.x)).toFixed(1)}px`;
          bubEl.style.top = `${Math.max(108, pt.y).toFixed(1)}px`;
        } else {
          bubEl.className = '';
        }
      }

      // Update floating NPC action pill (nearest adult NPC or clicked NPC)
      if (!pillEl) return;
      if (G.streetMap2DState.mode === 'bike' || nyopetState.open || brawlState.open || streetCombat.state.active || G.streetWorld.shopOpen || (typeof G.phoneState !== 'undefined' && G.phoneState.open)) {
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
        if (typeof G.earn === 'function') {
          G.earn(gain, { to: 'cash', label: `Hasil Copet · ${cfg.label}`, source: 'nyopet' });
        } else {
          G.sim.money = (G.sim.money || 0) + gain;
          G.sim.earnedToday = (G.sim.earnedToday || 0) + gain;
        }
        streetCrimeState.cooldowns[cfg.id] = 28;
        _setStreetHeat(streetCrimeState.heat + 1);
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
        if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('money.coins', { vol: 0.95 });
        else {
          G.playTone(659.25, 0.07, 'triangle', 0.07);
          setTimeout(() => G.playTone(880, 0.11, 'triangle', 0.07), 70);
        }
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
        if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.error', { vol: 0.95 });
        else {
          G.playTone(300, 0.12, 'sawtooth', 0.06);
          setTimeout(() => G.playTone(220, 0.16, 'sawtooth', 0.06), 110);
        }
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

    // ---------- GULET JALANAN LANGSUNG DI LUAR KOS 2D (TANPA ARENA TERPISAH) ----------
    function openStreetBrawl(npcId) {
      return streetCombat.startFight(npcId);
    }
    window.openStreetBrawl = openStreetBrawl;

    function closeStreetBrawl() {
      streetCombat.endFightQuietly();
    }
    window.closeStreetBrawl = closeStreetBrawl;

    function tickStreetBrawl() {
      // Combat ticks directly inside tickStreetMap2D() on the 2D outdoor street canvas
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

      const cbFlee = document.getElementById('sm2d-cb-flee');
      if (cbFlee) cbFlee.addEventListener('click', (e) => {
        e.stopPropagation();
        streetCombat.finishFight('flee');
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
      });
    })();

    // Live Survival Tick inside animate()
    G.simAccum = 0;
}
