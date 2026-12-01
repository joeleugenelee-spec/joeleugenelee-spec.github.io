"""Build assets/app.zh.js and assets/site.zh.js from the English scripts.
Every replacement must match exactly once, so a change to the English script makes this fail loudly
instead of silently leaving English text on the Chinese page. Run: python3 build/make_zh_js.py"""
import pathlib, sys
A = pathlib.Path(__file__).resolve().parent.parent / 'assets'

APP = [
 # paths: the Chinese pages live one folder down
 ("`assets/", "`../assets/", None),
 # input sizing: a Chinese character is about twice as wide as a Latin letter
 ("n = Math.max(1, (el.value || el.placeholder).length)",
  "n = Math.max(1, [...(el.value || el.placeholder)].reduce((a, c) => a + (/[\\u2e80-\\u9fff\\uff00-\\uffef]/.test(c) ? 1.8 : 1), 0))", 1),
 # the six questions
 ("['What\\u2019s the ' + name + ' called?', 'Type it onto the wall, then add the number customers call.']",
  "['您的' + name + '叫什么名字？', '把店名写到墙上，再加上客人打的电话号码。']", 1),
 ("['What are you known for?', labels], ['Where do customers find you?', addr]",
  "['您最拿手的是什么？', labels], ['客人在哪里找到您？', addr]", 1),
 ("['How should new customers reach you?', 'Switch on every one that applies. The first becomes your main button.']",
  "['新客人怎么联系您？', '适用的都打开。第一个会成为您的主按钮。']", 1),
 ("['When are you open?', hours], ['Where should the Meet invite go?', card]",
  "['您什么时候营业？', hours], ['Meet 邀请发到哪里？', card]", 1),
 # trades
 ("""food: { label: 'restaurant', name: 'Your Restaurant', ph: ['Type your restaurant\\u2019s name', 'Type your best seller', 'Type a second dish', 'Type a third dish'], q: QS('restaurant', 'Label the layers with up to three dishes.', 'Print your address on the table.', 'Write your hours inside the neon.', 'Fill in the ticket.'),
      reach: { 'Call us': 'Submit application', 'Order online': 'Order online', 'Reserve a table': 'Reserve a table', 'Walk in': 'Get directions' }, tagline: 'Made to order, every day.', list: 'The lineup', extra: 'Shakes', see: 'See the menu', nav: ['Menu', 'Find us'], ticket: 'Meet invite', note: 'Sample food photography. Your real demo uses your own dishes and photos.' }""",
  """food: { label: '餐馆', name: '您的餐馆', ph: ['输入您的餐馆名称', '输入您的招牌菜', '第二道菜', '第三道菜'], q: QS('餐馆', '给每一层写上菜名，最多三道。', '把您的地址印在桌子上。', '把营业时间写进霓虹灯里。', '填写这张单子。'),
      reach: { '打电话给我们': '提交申请', '网上点餐': '网上点餐', '订位': '订位', '直接到店': '查看路线' }, tagline: '现点现做，天天如此。', list: '我们的菜', extra: '奶昔', see: '看菜单', nav: ['菜单', '店铺地址'], ticket: 'Meet 邀请', note: '示例食物照片。您真正的样品会用您自己的菜和照片。' }""", 1),
 ("""barber: { label: 'barber shop', name: 'Your Barber Shop', ph: ['Type your shop\\u2019s name', 'Type your signature cut', 'Type a second service', 'Type a third service'], q: QS('shop', 'Label the tools with up to three services.', 'Print your address on the counter.', 'Write your hours inside the neon.', 'Fill in the appointment card.'),
      reach: { 'Call us': 'Submit application', 'Book online': 'Book a chair', 'Walk in': 'Get directions', 'Message us': 'Message us' }, tagline: 'Sharp cuts and straight razors, no rush.', list: 'Services', extra: 'Hot towel shave', see: 'See services', nav: ['Services', 'Find us'], ticket: 'Meet invite', note: 'Sample photography. Your real demo uses your own shop and your own work.' }""",
  """barber: { label: '理发店', name: '您的理发店', ph: ['输入您的店名', '输入您的招牌发型', '第二项服务', '第三项服务'], q: QS('店', '给工具写上服务项目，最多三项。', '把您的地址印在柜台上。', '把营业时间写进霓虹灯里。', '填写这张预约卡。'),
      reach: { '打电话给我们': '提交申请', '网上预约': '预约座位', '直接到店': '查看路线', '给我们留言': '给我们留言' }, tagline: '利落发型，传统剃刀，不赶时间。', list: '服务项目', extra: '热毛巾修面', see: '看服务项目', nav: ['服务项目', '店铺地址'], ticket: 'Meet 邀请', note: '示例照片。您真正的样品会用您自己的店和作品。' }""", 1),
 ("""auto: { label: 'auto shop', name: 'Your Auto Shop', ph: ['Type your shop\\u2019s name', 'Type your main service', 'Type a second service', 'Type a third service'], q: QS('shop', 'Label the parts with up to three services.', 'Paint your address on the shop floor.', 'Write your hours inside the sign.', 'Fill in the work order.'),
      reach: { 'Call us': 'Submit application', 'Book a repair': 'Book a repair', 'Request a tow': 'Request a tow', 'Walk in': 'Get directions' }, tagline: 'Every part checked before it leaves the bay.', list: 'Services', extra: 'Inspections', see: 'See services', nav: ['Services', 'Find us'], ticket: 'Work order', note: 'Sample photography. Your real demo uses your own shop and your own work.' }""",
  """auto: { label: '修车店', name: '您的修车店', ph: ['输入您的店名', '输入您的主要服务', '第二项服务', '第三项服务'], q: QS('店', '给零件写上服务项目，最多三项。', '把您的地址漆在车间地上。', '把营业时间写在招牌上。', '填写这张工单。'),
      reach: { '打电话给我们': '提交申请', '预约维修': '预约维修', '叫拖车': '叫拖车', '直接到店': '查看路线' }, tagline: '每个零件出厂前都检查过。', list: '服务项目', extra: '车辆检查', see: '看服务项目', nav: ['服务项目', '店铺地址'], ticket: '工单', note: '示例照片。您真正的样品会用您自己的店和作品。' }""", 1),
 ("""salon: { label: 'salon', name: 'Your Salon', ph: ['Type your salon\\u2019s name', 'Type your signature service', 'Type a second service', 'Type a third service'], q: QS('salon', 'Label the look with up to three services.', 'Set your address on the wall above the counter.', 'Write your hours in the mirror.', 'Fill in the appointment card.'),
      reach: { 'Call us': 'Submit application', 'Book online': 'Book a visit', 'Message us': 'Message us', 'Walk in': 'Get directions' }, tagline: 'Cut, colour and care, by appointment.', list: 'Services', extra: 'Bridal and events', see: 'See services', nav: ['Services', 'Find us'], ticket: 'Meet invite', note: 'Sample photography. Your real demo uses your own salon and your own work.' }""",
  """salon: { label: '美发店', name: '您的美发店', ph: ['输入您的店名', '输入您的招牌服务', '第二项服务', '第三项服务'], q: QS('店', '给造型写上服务项目，最多三项。', '把您的地址挂在柜台上方的墙上。', '把营业时间写在镜子上。', '填写这张预约卡。'),
      reach: { '打电话给我们': '提交申请', '网上预约': '预约到店', '给我们留言': '给我们留言', '直接到店': '查看路线' }, tagline: '剪发、染发和护理，欢迎预约。', list: '服务项目', extra: '新娘及活动造型', see: '看服务项目', nav: ['服务项目', '店铺地址'], ticket: 'Meet 邀请', note: '示例照片。您真正的样品会用您自己的店和作品。' }""", 1),
 ("""home: { label: 'home service', name: 'Your Company', ph: ['Type your company\\u2019s name', 'Type your main service', 'Type a second service', 'Type a third service'], q: QS('company', 'Label the tools with up to three services.', 'Mark your address on the driveway.', 'Write your hours inside the sign.', 'Fill in the job sheet.'),
      reach: { 'Call us': 'Submit application', 'Request a quote': 'Request a quote', 'Book a visit': 'Book a visit', 'Emergency call-out': 'Call for emergencies' }, tagline: 'Fixed right on the first visit.', list: 'Services', extra: 'Emergency call-outs', see: 'See services', nav: ['Services', 'Areas'], ticket: 'Job sheet', note: 'Sample photography. Your real demo uses your own jobs and your own photos.' }""",
  """home: { label: '上门服务', name: '您的公司', ph: ['输入您的公司名称', '输入您的主要服务', '第二项服务', '第三项服务'], q: QS('公司', '给工具写上服务项目，最多三项。', '把您的地址标在车道上。', '把营业时间写在招牌上。', '填写这张派工单。'),
      reach: { '打电话给我们': '提交申请', '索取报价': '索取报价', '预约上门': '预约上门', '紧急上门': '紧急呼叫' }, tagline: '第一次上门就修好。', list: '服务项目', extra: '紧急上门', see: '看服务项目', nav: ['服务项目', '服务地区'], ticket: '派工单', note: '示例照片。您真正的样品会用您自己的工程和照片。' }""", 1),
 ("""shop: { label: 'shop', name: 'Your Shop', ph: ['Type your shop\\u2019s name', 'Type your best seller', 'Type a second product', 'Type a third product'], q: QS('shop', 'Label the products with up to three things you sell.', 'Stamp your address on the wall above the counter.', 'Write your hours on the sign.', 'Fill in the tag.'),
      reach: { 'Call us': 'Submit application', 'Order online': 'Shop online', 'Visit the shop': 'Get directions', 'Message us': 'Message us' }, tagline: 'New on the shelves every week.', list: 'In the shop', extra: 'Gift cards', see: 'See the shop', nav: ['Shop', 'Find us'], ticket: 'Meet invite', note: 'Sample photography. Your real demo uses your own products and photos.' }""",
  """shop: { label: '商店', name: '您的商店', ph: ['输入您的店名', '输入您最畅销的商品', '第二件商品', '第三件商品'], q: QS('店', '给商品贴上标签，最多三样。', '把您的地址印在柜台上方的墙上。', '把营业时间写在招牌上。', '填写这张吊牌。'),
      reach: { '打电话给我们': '提交申请', '网上订购': '网上购物', '到店逛逛': '查看路线', '给我们留言': '给我们留言' }, tagline: '货架每周都有新品。', list: '店内商品', extra: '礼品卡', see: '逛逛商店', nav: ['商店', '店铺地址'], ticket: 'Meet 邀请', note: '示例照片。您真正的样品会用您自己的商品和照片。' }""", 1),
 # the preview site
 ("set('phone', data.phone || 'Your nu", "set('phone', data.phone || '您的电", 1),
 ("set('dish1', data.dish1 || 'Your best seller'); set('dish2', data.dish2 || 'Your second'); set('dish3', data.dish3 || 'Your third');",
  "set('dish1', data.dish1 || '您的招牌'); set('dish2', data.dish2 || '第二道'); set('dish3', data.dish3 || '第三道');", 1),
 ("set('street', data.street || 'Your street'); set('town', data.town || 'Your town'); set('address', [data.street, data.town].filter(Boolean).join(', ') || 'Your address');",
  "set('street', data.street || '您的街道'); set('town', data.town || '您的城市'); set('address', [data.street, data.town].filter(Boolean).join('，') || '您的地址');", 1),
 ("set('hours', data.hours || 'Your hours'); set('hoursline', data.hours ? 'Open ' + data.hours + '.' : ''); set('hoursline2', data.hours ? 'Open ' + data.hours + '.' : 'Your opening hours go here.');",
  "set('hours', data.hours || '您的营业时间'); set('hoursline', data.hours ? '营业时间：' + data.hours + '。' : ''); set('hoursline2', data.hours ? '营业时间：' + data.hours + '。' : '您的营业时间会显示在这里。');", 1),
 ("set('reachk', reach.length > 1 ? 'Order your way' : 'Ready when you are'); set('phoneline', data.phone ? 'Or call ' + data.phone + '.' : '');",
  "set('reachk', reach.length > 1 ? '怎么方便怎么来' : '随时为您准备好'); set('phoneline', data.phone ? '或致电 ' + data.phone + '。' : '');", 1),
 ("b.textContent === 'Submit application'", "b.textContent === '提交申请'", 1),
 # the builder
 ("i === 0 ? 'Main button' : i > 0 ? 'Also shown' : ''", "i === 0 ? '主按钮' : i > 0 ? '也会显示' : ''", 1),
 ("i === SC.length - 1 ? 'Finish my site' : 'Next'", "i === SC.length - 1 ? '完成我的网站' : '下一步'", 1),
 ("say(qi, first.type === 'email' ? 'Write an email address with an @, like name@gmail.com.' : 'Fill in the ' + (first.getAttribute('aria-label') || first.previousElementSibling.textContent).toLowerCase() + ' to keep going.')",
  "say(qi, first.type === 'email' ? '请填写带 @ 的电子邮箱，例如 name@gmail.com。' : '请先填写' + (first.getAttribute('aria-label') || first.previousElementSibling.textContent) + '再继续。')", 1),
 ("say(qi, 'Switch on at least one.')", "say(qi, '请至少打开一项。')", 1),
 ("say(qi, 'Tick mornings or afternoons.')", "say(qi, '请选择上午或下午。')", 1),
 ("[['Business', data.business], ['Kind of business', tr().label], ['Phone', data.phone], ['Known for', [data.dish1, data.dish2, data.dish3].filter(Boolean).join(', ')], ['Address', [data.street, data.town].filter(Boolean).join(', ')], ['Customers reach you by', [].concat(data.reach || []).join(', ')], ['Open', data.hours], ['Your name', data.owner], ['Email for the invite', data.email], ['Better time for the Meet', data.time]]",
  "[['店名', data.business], ['行业', tr().label], ['电话', data.phone], ['招牌', [data.dish1, data.dish2, data.dish3].filter(Boolean).join('、')], ['地址', [data.street, data.town].filter(Boolean).join('，')], ['客人联系方式', [].concat(data.reach || []).join('、')], ['营业时间', data.hours], ['您的姓名', data.owner], ['接收邀请的邮箱', data.email], ['方便开 Meet 的时间', data.time]]", 1),
 # sent screen
 ("(data.owner ? ', from ' + data.owner : '')", "(data.owner ? '，' + data.owner + ' 提交' : '')", 1),
 ("ok === false ? 'Application not sent' : 'Application received'", "ok === false ? '申请未发送' : '申请已收到'", 1),
 ("ok ? 'Our manager will email your Google Meet invite.' : ok === false ? 'Something went wrong sending it. Your answers are saved on this device; press Back and try again.' : 'Preview mode: this was saved on this device and has not been sent to anyone yet.'",
  "ok ? '我们的经理会把 Google Meet 邀请发到您的邮箱。' : ok === false ? '发送时出了问题。您的回答已保存在这台设备上，请按返回再试一次。' : '预览模式：内容已保存在这台设备上，还没有发送给任何人。'", 1),
 ("const txt = 'Moonshot Sites answers\\n' + rows().map(r => `${r[0]}: ${r[1] || ''}`)", "const txt = 'Moonshot Sites 回答\\n' + rows().map(r => `${r[0]}：${r[1] || ''}`)", 1),
 ("e.target.textContent = 'Copied'; } catch (x) { e.target.textContent = 'Copy blocked'; } setTimeout(() => e.target.textContent = 'Copy my answers', 1800)",
  "e.target.textContent = '已复制'; } catch (x) { e.target.textContent = '无法复制'; } setTimeout(() => e.target.textContent = '复制我的回答', 1800)", 1),
]
SITE = [("tog.textContent = o ? 'Close' : 'Menu'", "tog.textContent = o ? '关闭' : '菜单'", 1),
        ("`assets/", "`../assets/", None)]

def build(src, dst, reps):
    s = (A / src).read_text(); bad = []
    for old, new, n in reps:
        c = s.count(old)
        if (n is not None and c != n) or c == 0: bad.append(f'{src}: expected {n} of {old[:70]!r}, found {c}')
        s = s.replace(old, new)
    if bad: sys.exit('\n'.join(bad))
    (A / dst).write_text(s); print('wrote', dst)

build('app.js', 'app.zh.js', APP)
build('site.js', 'site.zh.js', SITE)
