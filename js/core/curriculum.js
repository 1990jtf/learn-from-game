(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});

  NS.CURRICULUM = [
    // ==================== 上册 · 阳光海岛 ====================
    {
      id: 'length-ruler',
      semester: 1,
      unitTag: '上册 · 长度单位 / 厘米和米',
      title: '精灵测量工坊',
      subtitle: '拉尺子量物体、选厘米或米、1米=100厘米',
      icon: '📏',
      accent: '#0ea5e9',
      accentDark: '#0369a1',
      softBg: '#e0f2fe',
      levels: [
        { level: 1, name: '启蒙星', desc: '从 0 刻度开始量一量' },
        { level: 2, name: '进阶星', desc: '选对厘米(cm)与米(m)' },
        { level: 3, name: '王者星', desc: '断尺测量 & 米厘米换算' }
      ],
      lesson: {
        rhyme: '口诀：量短用厘米，量长要用米；左端对准零，断尺大减小！',
        points: [
          '1 米 = 100 厘米（记作 1 m = 100 cm），伸开双臂大约 1 米，手指宽大约 1 厘米。',
          '用尺子测量时，物体一端对准 0 刻度，另一端对着几就是几厘米。',
          '如果不是从 0 开始量（比如从 3 量到 9），用 终点刻度 − 起点刻度 = 9 − 3 = 6 厘米！'
        ]
      }
    },
    {
      id: 'vertical-math',
      semester: 1,
      unitTag: '上册 · 100以内加减法（笔算）',
      title: '竖式火箭发射台',
      subtitle: '小棒方块可视化，进位加与退位减发射火箭',
      icon: '🚀',
      accent: '#f97316',
      accentDark: '#c2410c',
      softBg: '#ffedd5',
      levels: [
        { level: 1, name: '启蒙星', desc: '不进位加 & 不退位减' },
        { level: 2, name: '进阶星', desc: '个位满十进 1 的加法' },
        { level: 3, name: '王者星', desc: '向十位借 1 当 10 退位减' }
      ],
      lesson: {
        rhyme: '口诀：相同数位要对齐，先从个位开始算；满十进一莫忘记，不够减时借一当十！',
        points: [
          '个位对齐个位，十位对齐十位，永远先算右边的个位。',
          '加法时，如果个位加起来 ≥ 10，就向十位进 1（点亮“进1”小灯）。',
          '减法时，如果个位不够减，向十位借 1 当 10，十位记得少 1 哦！'
        ]
      }
    },
    {
      id: 'multiply-bubble',
      semester: 1,
      unitTag: '上册 · 1~9表内乘法 & 乘加乘减',
      title: '九九魔法泡泡龙',
      subtitle: '水果矩阵看乘法意义，戳泡泡练 1~9 口诀与乘加乘减',
      icon: '✨',
      accent: '#ec4899',
      accentDark: '#be185d',
      softBg: '#fce7f3',
      levels: [
        { level: 1, name: '启蒙星', desc: '1~6 表内乘法 & 水果阵' },
        { level: 2, name: '进阶星', desc: '7~9 乘法口诀泡泡战' },
        { level: 3, name: '王者星', desc: '乘加、乘减大挑战' }
      ],
      lesson: {
        rhyme: '口诀：几个相同数相加，写成乘法最省力；乘加乘减在一起，先算乘法再加减！',
        points: [
          '例如 4 盘草莓，每盘 6 个，加法是 6+6+6+6，乘法写成 4 × 6 = 24（四六二十四）。',
          '熟记 1~9 乘法口诀，可以随时点右上角的“📜口诀表”复习。',
          '遇到 5 × 6 + 4 或 7 × 8 − 6，必须先算乘法，再算加减法！'
        ]
      }
    },
    {
      id: 'division-picnic',
      semester: 1,
      unitTag: '上册(新版)/下册 · 表内除法',
      title: '森林野餐平均分',
      subtitle: '亲手把美食平均分给小动物，用乘法口诀求商',
      icon: '🍓',
      accent: '#22c55e',
      accentDark: '#15803d',
      softBg: '#dcfce7',
      levels: [
        { level: 1, name: '启蒙星', desc: '动手平均分到篮子里' },
        { level: 2, name: '进阶星', desc: '2~6 乘法口诀求商' },
        { level: 3, name: '王者星', desc: '7~9 乘法口诀快速求商' }
      ],
      lesson: {
        rhyme: '口诀：每份分得同样多，才叫公平平均分；除法求商有妙招，倒想乘法口诀表！',
        points: [
          '把 12 个胡萝卜平均分给 3 只小兔，每只分 4 个，写作 12 ÷ 3 = 4。',
          '12 是被除数，3 是除数，4 是商。',
          '算 56 ÷ 7 = ? 时，想“七（八）五十六”，立刻得出商是 8！'
        ]
      }
    },
    {
      id: 'angle-kingdom',
      semester: 1,
      unitTag: '上册 · 角的初步认识',
      title: '魔法三角尺王国',
      subtitle: '用魔法三角尺比一比直角、锐角、钝角，动手拉出角',
      icon: '📐',
      accent: '#8b5cf6',
      accentDark: '#6d28d9',
      softBg: '#ede9fe',
      levels: [
        { level: 1, name: '启蒙星', desc: '认识顶点与边、辨认直角' },
        { level: 2, name: '进阶星', desc: '用三角尺比出锐角与钝角' },
        { level: 3, name: '王者星', desc: '动手拖动射线造出指定角' }
      ],
      lesson: {
        rhyme: '口诀：一个顶点两条边，角的大小看张口；比直角小是锐角，比直角大是钝角！',
        points: [
          '角是由 1 个顶点和 2 条直直的边组成的。',
          '角的大小与两条边的长短无关，只与两边张开的大小有关！',
          '锐角 < 直角 (90°) < 钝角。可以用三角尺上的直角贴上去比一比。'
        ]
      }
    },
    {
      id: 'sort-compass',
      semester: 1,
      unitTag: '2025新版上册 · 分类整理 & 校园小导游',
      title: '小小导游与整理屋',
      subtitle: '“正”字统计法分类整理 + 东南西北校园寻宝',
      icon: '🧭',
      accent: '#14b8a6',
      accentDark: '#0f766e',
      softBg: '#ccfbf1',
      levels: [
        { level: 1, name: '启蒙星', desc: '学会看“正”字统计表' },
        { level: 2, name: '进阶星', desc: '上北下南左西右东寻宝' },
        { level: 3, name: '王者星', desc: '方向综合导航 & 分类推理' }
      ],
      lesson: {
        rhyme: '口诀：一个“正”字代表五，地图上北又下南，左西右东记心间！',
        points: [
          '统计数据时，写一个完整的“正”字正好有 5 笔，代表 5 个！',
          '看地图辨方向：上北、下南、左西、右东。',
          '东和西相对，南和北相对。面向北时，背后是南，左边是西，右边是东。'
        ]
      }
    },

    // ==================== 下册 · 星辰大陆 ====================
    {
      id: 'time-castle',
      semester: 2,
      unitTag: '下册(新版)/上册 · 认识时间',
      title: '滴答时间大城堡',
      subtitle: '亲手拨动时针与分针，认读几时几分与经过时间',
      icon: '⏰',
      accent: '#f59e0b',
      accentDark: '#b45309',
      softBg: '#fef3c7',
      levels: [
        { level: 1, name: '启蒙星', desc: '认识整时、半时与 5 分一格' },
        { level: 2, name: '进阶星', desc: '亲手拨钟表到指定时间' },
        { level: 3, name: '王者星', desc: '精确认读 & 算经过了多久' }
      ],
      lesson: {
        rhyme: '口诀：短粗时针走大格，细长分针走小格；分针走一圈六十，正好就是一小时！',
        points: [
          '1 时 = 60 分。钟面上有 12 个大格，60 个小格。',
          '分针每走 1 大格就是 5 分钟（指着 3 是 15 分，指着 6 是 30 分，指着 9 是 45 分）。',
          '时针刚走过数字几，就是几时多，千万别被接近下一个数骗了哦！'
        ]
      }
    },
    {
      id: 'remainder-bakery',
      semester: 2,
      unitTag: '下册 · 有余数的除法',
      title: '余数魔法烘焙屋',
      subtitle: '把纸杯蛋糕装盒体验余数，攻克“余数小于除数”与租船问题',
      icon: '🍪',
      accent: '#fb7185',
      accentDark: '#be123c',
      softBg: '#ffe4e6',
      levels: [
        { level: 1, name: '启蒙星', desc: '动手装盒认识商和余数' },
        { level: 2, name: '进阶星', desc: '口诀算有余数除法' },
        { level: 3, name: '王者星', desc: '余数小于除数 & 租船进一法' }
      ],
      lesson: {
        rhyme: '口诀：平均分完有剩下，剩下的数叫余数；铁律千万要牢记，余数必须比除数小！',
        points: [
          '14 个蛋糕每盒装 4 个，装了 3 盒还剩 2 个：14 ÷ 4 = 3（盒）…… 2（个）。',
          '余数 < 除数！如果除数是 5，余数最大只能是 4。',
          '租船/坐车问题里，剩下的小朋友也要坐船，所以要“商 + 1”（进一法）！'
        ]
      }
    },
    {
      id: 'mixed-ops-bridge',
      semester: 2,
      unitTag: '下册 · 混合运算',
      title: '优先级彩虹大桥',
      subtitle: '两步脱式计算：点出先算哪一步，乘除和小括号魔法！',
      icon: '⚡',
      accent: '#6366f1',
      accentDark: '#4338ca',
      softBg: '#e0e7ff',
      levels: [
        { level: 1, name: '启蒙星', desc: '同级运算从左往右算' },
        { level: 2, name: '进阶星', desc: '先算乘除，后算加减' },
        { level: 3, name: '王者星', desc: '有小括号要先算括号里！' }
      ],
      lesson: {
        rhyme: '口诀：同级从左往右算，先算乘除后加减；遇到神奇小括号，括号里面最优先！',
        points: [
          '只有加减，或只有乘除时，按从左到右的顺序依次计算。',
          '既有乘除又有加减时，不论乘除在左边还是右边，都要先算乘除！',
          '一旦出现小括号 ( )，小括号拥有最高特权，必须最先计算里面！'
        ]
      }
    },
    {
      id: 'place-value-tower',
      semester: 2,
      unitTag: '下册 · 万以内数的认识',
      title: '万数魔法算盘塔',
      subtitle: '拨动千百十个四位数珠，轻松攻克中间带0读写与比大小',
      icon: '💎',
      accent: '#06b6d4',
      accentDark: '#0e7490',
      softBg: '#cffafe',
      levels: [
        { level: 1, name: '启蒙星', desc: '拨动计数器造出千以内数' },
        { level: 2, name: '进阶星', desc: '攻克万以内中间有0的数' },
        { level: 3, name: '王者星', desc: '万以内比大小 & 整百整千算' }
      ],
      lesson: {
        rhyme: '口诀：十个一百是一千，十个一千是一万；中间有零只读一，末尾有零都不读！',
        points: [
          '数位从右往左依次是：个位、十位、百位、千位、万位。',
          '写数时，哪一位上一个珠子也没有，就要写 0 占位（例如三千零四十写作 3040）。',
          '比较大小时，先比位数（四位数 > 三位数）；位数相同，从最高位依次比起！'
        ]
      }
    },
    {
      id: 'weight-scale',
      semester: 2,
      unitTag: '下册 · 克和千克',
      title: '森林天平小超市',
      subtitle: '放砝码让动态天平平衡，掌握克(g)、千克(kg)与换算',
      icon: '⚖️',
      accent: '#10b981',
      accentDark: '#047857',
      softBg: '#d1fae5',
      levels: [
        { level: 1, name: '启蒙星', desc: '放砝码让魔法天平平衡' },
        { level: 2, name: '进阶星', desc: '生活估重：选克还是千克' },
        { level: 3, name: '王者星', desc: '1千克=1000克换算挑战' }
      ],
      lesson: {
        rhyme: '口诀：较轻物品常用克，较重物品用千克；1 千克就是 1000 克，两袋食盐正好满！',
        points: [
          '1 枚 2 分硬币大约重 1 克(g)；两袋 500 克的食盐加起来正好是 1 千克(kg)。',
          '1 千克 = 1000 克（1 kg = 1000 g）。',
          '比较不同单位的重量时，先统一换算成一样的单位再比较！'
        ]
      }
    },
    {
      id: 'logic-motion-lab',
      semester: 2,
      unitTag: '上下册综合 · 图形运动 & 搭配推理',
      title: '图形与神探实验室',
      subtitle: '镜面对称拼图、动态平移旋转游乐园、小侦探逻辑推理',
      icon: '🔍',
      accent: '#a855f7',
      accentDark: '#7e22ce',
      softBg: '#f3e8ff',
      levels: [
        { level: 1, name: '启蒙星', desc: '画对称图 & 辨平移旋转' },
        { level: 2, name: '进阶星', desc: '数字与穿衣有序搭配' },
        { level: 3, name: '王者星', desc: '小侦探排除法逻辑推理' }
      ],
      lesson: {
        rhyme: '口诀：对折重合轴对称，直移平移转旋转；搭配有序不重漏，推理先找确定句！',
        points: [
          '轴对称：沿着对称轴对折，左右两边完全重合！',
          '平移：物体沿直线移动，方向不变（电梯、滑梯）；旋转：绕着中心转动（风车、摩天轮）。',
          '逻辑推理：先找最确定的线索（“我拿的是…”），再用排除法一步步确定其他人！'
        ]
      }
    }
  ];

  NS.getIslandById = function (id) {
    return NS.CURRICULUM.find((item) => item.id === id) || null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
