// Official LEGO specifications; prices are user-provided CNY demo references.
export const SETS = [
  {
    "id": "71799",
    "name": "幻影忍者城市市集",
    "english": "NINJAGO® City Markets",
    "pieces": 6163,
    "figures": 21,
    "price": 2999,
    "priceNote": "用户提供的人民币演示参考价，未验证中国现价；不构成官方报价。",
    "image": "71799-set.jpg",
    "source": "https://www.lego.com/en-us/product/ninjago-city-markets-71799",
    "dimensions": "高 46 × 宽 51 × 深 25 cm",
    "layers": [
      {
        "label": "分层全景",
        "title": "让城市，一层层打开",
        "description": "实物分解摄影呈现可拆分的上层建筑、步道与底层街区；点击下方层级定位，观察它们如何组合。",
        "image": "71799-exploded.jpg"
      },
      {
        "label": "穿城缆车",
        "title": "穿城缆车",
        "description": "官方实物细节图：可在不同高度间运行的缆车。此图展示局部机构，不对应整层拆解。",
        "image": "71799-cable-car.jpg"
      },
      {
        "label": "俱乐部内构",
        "title": "卡拉 OK 俱乐部",
        "description": "官方内构细节图：俱乐部内的台球桌与休闲空间。此图展示局部内景，不对应整层拆解。",
        "image": "71799-karaoke.jpg"
      },
      {
        "label": "公寓内构",
        "title": "Arin 的公寓",
        "description": "官方内构细节图：Arin 的公寓生活空间。此图展示局部房间，不对应整层拆解。",
        "image": "71799-apartment.jpg"
      }
    ]
  },
  {
    "id": "71837",
    "name": "幻影忍者城市工坊",
    "english": "NINJAGO® City Workshops",
    "pieces": 3244,
    "figures": 10,
    "price": 2199,
    "priceNote": "用户提供的人民币演示参考价，未验证中国现价；不构成官方报价。",
    "image": "71837-set.jpg",
    "source": "https://www.lego.com/en-us/product/ninjago-city-workshops-71837",
    "dimensions": "高 41 × 宽 25 × 深 25 cm",
    "layers": [
      {
        "label": "整体展示",
        "title": "幻影忍者城市工坊",
        "description": "官方完整套装商品图，用于观察整套造型；不代表单独楼层或拆解状态。",
        "image": "71837-set.jpg"
      },
      {
        "label": "吊臂工坊",
        "title": "吊臂下的机甲工作间",
        "description": "实物机构特写：吊钩与工坊协同作业。该套装当前提供机构与房间导览，尚无独立逐层拆解影像。",
        "image": "71837-crane.jpg"
      },
      {
        "label": "公寓内构",
        "title": "赞的公寓",
        "description": "官方内构细节图：Zane（赞）的公寓。此图展示局部房间，不对应整层拆解。",
        "image": "71837-apartment.jpg"
      },
      {
        "label": "模型商店",
        "title": "模型店里的机甲",
        "description": "官方内构细节图：模型店中的机甲制作场景。此图展示局部店铺，不对应整层拆解。",
        "image": "71837-model-shop.jpg"
      }
    ]
  },
  {
    "id": "10326",
    "name": "自然历史博物馆",
    "english": "Natural History Museum",
    "pieces": 4014,
    "figures": 7,
    "price": 2499,
    "priceNote": "用户提供的人民币演示参考价，未验证中国现价；不构成官方报价。",
    "image": "10326-set.jpg",
    "source": "https://www.lego.com/en-us/product/natural-history-museum-10326",
    "dimensions": "高 31 × 宽 39 × 深 25 cm",
    "layers": [
      {
        "label": "掀开屋顶",
        "title": "把屋顶，轻轻拿起",
        "description": "真实拼搭摄影记录屋顶移开的动作。沿着上层展厅与首层中庭继续向下，探索可拆卸模块中的细节。",
        "image": "10326-lift-roof.jpg"
      },
      {
        "label": "上层展厅",
        "title": "抬起上层，看见星空",
        "description": "独立上层模块的真实俯视摄影：太阳系陈列、地球展件与旋转楼梯，让每一面墙后的巧思完整显现。",
        "image": "10326-upper-floor.jpg"
      },
      {
        "label": "首层底板",
        "title": "回到首层，走进中庭",
        "description": "移去上层后的真实首层模块：腕龙骨架穿越中庭，入口、展柜与阶梯一览无余。博物馆并不存在虚构的第三层。",
        "image": "10326-ground-floor.jpg"
      },
      {
        "label": "馆长阁楼",
        "title": "天窗下的馆长办公室",
        "description": "馆长办公室的真实内景特写；阁楼细节与首层、上层拆分照片相互补充。",
        "image": "10326-office.jpg"
      }
    ]
  }
];

export const WORLDS = [
  {
    "id": "ninjago",
    "name": "幻影忍者",
    "en": "NINJAGO",
    "description": "沿着缆车与空中步道，走进忍者城市的街巷日常。",
    "image": "71799-hero.jpg",
    "color": "#e85f3c",
    "module": "tea"
  },
  {
    "id": "icons",
    "name": "经典街区",
    "en": "Icons",
    "description": "从自然历史博物馆出发，探索模块化建筑组成的街景。",
    "image": "10326-street.jpg",
    "color": "#caa46b",
    "module": "museum"
  },
  {
    "id": "space",
    "name": "太空探索",
    "en": "Space",
    "description": "以 NASA 阿尔忒弥斯太空发射系统的积木模型，开启太空探索。",
    "image": "10341-space.jpg",
    "color": "#79a7d8",
    "module": "workshop"
  },
  {
    "id": "botanicals",
    "name": "植物花园",
    "en": "Botanicals",
    "description": "用积木盆景里的枝叶与花朵，留住一方安静绿意。",
    "image": "10281-bonsai.jpg",
    "color": "#91ad78",
    "module": "tree"
  }
] as const;

export const HERO_IMAGE = '71799-hero.jpg';
