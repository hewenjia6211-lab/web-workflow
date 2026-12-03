export const media = (name: string) => `${import.meta.env.BASE_URL}media/${name}`
export const variants = [
  { name: '星瀚银', edition: '丹拿联合调音版', price: 449, color: '#b9c1cb', filter: 'saturate(0) brightness(1.06)', label: 'STELLAR SILVER' },
  { name: '水漾蓝', edition: '标准版', price: 399, color: '#90b6d3', filter: 'sepia(.35) saturate(1.9) hue-rotate(159deg)', label: 'WATER BLUE' },
  { name: '珠光白', edition: '标准版', price: 399, color: '#f5f4ee', filter: 'saturate(0) brightness(1.2)', label: 'PEARL WHITE' },
]
// 人工整理的固定例句，非在线翻译服务。
export const phrases = [
  { zh: '你好，请问登机口在哪里？', en: 'Hello, where is the boarding gate?', ja: 'こんにちは、搭乗ゲートはどこですか？', ko: '안녕하세요, 탑승구는 어디인가요?' },
  { zh: '我们可以约明天上午十点开会吗？', en: 'Could we meet tomorrow at ten in the morning?', ja: '明日の午前10時に会議を開けますか？', ko: '내일 오전 10시에 회의할 수 있을까요?' },
  { zh: '请给我一杯不加糖的拿铁，谢谢。', en: 'An unsweetened latte, please. Thank you.', ja: '砂糖なしのラテを一杯お願いします。', ko: '설탕 없는 라테 한 잔 주세요. 감사합니다.' },
]
export const shop = 'https://www.opposhop.cn/cn/web/products/33453.html'
export const comparisons = [
  ['参考价格', '¥399 起 / 丹拿版 ¥449', '历史首发参考 ¥269'],
  ['主动降噪深度¹', '至高 55dB', '至高 49dB'],
  ['声学单元', '11mm + 6mm 同轴双动圈', '12.4mm 镀钛动圈'],
  ['综合续航²', '最长 45 小时', '最长 44 小时'],
  ['调音', '丹拿联合调音（仅星瀚银）', 'OPPO 原声调音'],
  ['AI 翻译⁵', '支持（需适配机型）', '以官方适配列表为准'],
  ['配色', '星瀚银 / 水漾蓝 / 珠光白', '晨曦白 / 夜影灰'],
]
