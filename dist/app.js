const root = document.querySelector('#root'), dialog = document.querySelector('dialog')
let en = localStorage.getItem('cheeze-language') === 'en'
const t = (ru,eng) => en ? eng : ru
const I = (name,size=20) => `<svg width="${size}" height="${size}" aria-hidden="true"><use href="icons.svg#${name}"></use></svg>`
const button = (action,html,style='btn') => `<button class="${style}" data-action="${action}">${html}</button>`
const brand = '<a class="brand" href="#home"><img src="logo.svg" width="43" height="43" alt="">Cheeze Networks</a>'
function lang(placement='header'){
 const current=en?'en':'ru'
 const options=[['ru','Русский'],['en','English']].map(([code,label])=>
  `<button type="button" lang="${code}" data-language="${code}" aria-pressed="${code===current}">${label}${code===current?I('check',16):''}</button>`
 ).join('')
 return `<details class="language-picker" id="language-${placement}">
  <summary class="language" aria-label="${t('Язык: русский','Language: English')}">${I('globe',18)}${current.toUpperCase()}${I('chevron-down',14)}</summary>
  <div class="language-options">${options}</div>
 </details>`
}
const platforms = ['Windows','macOS','Linux','Android'], logos = ['windows11','apple','linux','android']
const clients = ['CheezyVPN','CheezyClash']
const platform = () => /Android/i.test(navigator.userAgent)?3:/Mac/i.test(navigator.userAgent)?1:/Linux/i.test(navigator.userAgent)?2:0
let client=0, os=platform()
const trial = () => t('14 дней бесплатно','14 days free')
const guide = () => t('Как подключиться','How to connect')
const getApp = () => t('Скачать приложение','Download app')
const links = () => `<a href="#apps">${t('Приложения','Apps')}</a>${button('guide',t('Инструкция','Setup guide'),'plain')}${button('team',t('Для команд','For teams'),'plain')}<a href="#faq">FAQ</a>`
const qa = () => [
 [t('Как получить 14 дней бесплатно?','How do I get a 14-day trial?'),t('Установите CheezyVPN и зарегистрируйтесь в приложении. Пробный период начнётся после регистрации. В CheezyClash пробного периода нет.','Install CheezyVPN and register in the app. Your trial starts when you sign up. CheezyClash does not include a trial.')],
 [t('Чем отличаются приложения?','How are the apps different?'),t('В CheezyVPN можно войти в аккаунт и управлять подпиской. CheezyClash — клиент с открытым кодом для тех, кому нужен импорт своих конфигураций и настройка маршрутов.','CheezyVPN lets you sign in and manage your plan. CheezyClash is an open-source client with custom configuration imports and routing rules.')],
 [t('У меня уже есть ссылка на подписку. Что дальше?','I have a subscription link. What next?'),t('Откройте ссылку в браузере и следуйте инструкции или импортируйте её в совместимый клиент. Выберите сервер и включите VPN. Храните ссылку в секрете.','Open the link in your browser and follow the steps, or import it into a compatible client. Choose a server and turn on the VPN. Keep your link private.')],
 [t('Где посмотреть подключённые устройства?','Where can I see my devices?'),t('Откройте раздел «Устройства» в личном кабинете. Новые устройства появляются в списке автоматически после первого подключения.','Open Devices in your account. New devices appear automatically after their first connection.')]
].map(([q,a])=>`<details><summary>${q}${I('plus')}</summary><p>${a}</p></details>`).join('')
function landing(){
 const stats=[
 ['layers','VLESS + REALITY',t('Современные протоколы','Modern protocols')],
 ['gauge',t('Скорость','Speed'),t('Без дополнительных лимитов','No added speed limits')],
 ['shield-check',t('99,9%','99.9%'),t('Доступность сети','Network uptime')],
 ['network',t('Умная маршрутизация','Smart routing'),t('Гибкие правила для трафика','Flexible traffic rules')]]
 return `<header class="top"><div class="wrap row">${brand}<nav>${links()}</nav><div class="tools">${lang()}
 <a class="btn account" href="#dashboard" aria-label="${t('Личный кабинет','My account')}">${I('user-round',18)}<span>${t('Личный кабинет','My account')}</span><b>${t('Кабинет','Account')}</b></a>
 <button class="menu" data-action="menu" aria-label="${t('Меню','Menu')}">${I('menu',24)}</button></div></div></header>
 <main class="wrap">
 <section class="hero">
 <div class="copy">
 ${button('trial',I('gift',17)+trial(),'pill')}
 <h1>${t('Интернет','Internet')}<br><em>${t('без границ','without limits')}</em></h1>
 <p>${t('Наш сервис обеспечивает частным пользователям и компаниям быстрый, безопасный и конфиденциальный доступ в интернет.','Our service gives individuals and businesses fast, secure, and private internet access.')}</p>
 <div class="actions">${button('download0',I('download')+getApp(),'btn primary')}${button('guide',I('book-open')+guide())}</div>
 <div class="platforms">${platforms.map((p,i)=>button('platform'+i,I(logos[i],i===3?23:17)+p,'plain')).join('')}</div>
 </div>
 <div class="earth" aria-hidden="true"><canvas class="world" width="1000" height="1000"></canvas></div>
 </section>
 <div class="stats">${stats.map(([icon,value,title])=>`<div>${I(icon,30)}<div><strong${icon==='shield-check'?' class="uptime"':''}>${value}</strong><span>${title}</span></div></div>`).join('')}</div>
 <section class="lower" id="apps"><h2>${t('Выберите приложение','Choose your app')}</h2>
 <div class="clients">${clients.map((name,i)=>`<article class="panel"><div class="appicon">${i?I('terminal',29):'<img src="logo.svg" alt="" width="36">'}</div>
 <h3>${name}</h3><p>${i?t('Клиент с открытым кодом. Импортируйте свои конфигурации и задавайте правила маршрутизации.','An open-source client for custom configurations and routing rules.'):t('Зарегистрируйтесь в приложении и получите 14 дней бесплатно. Управляйте подпиской без ручной настройки.','Sign up in the app for a free 14-day trial. Manage your subscription without manual setup.')}</p>
 ${button('download'+i,I('download',18)+t('Скачать ','Download ')+name,'btn '+(!i?'primary':''))}</article>`).join('')}</div></section>
 <section id="faq" class="lower faq"><h2>${t('Частые вопросы','FAQ')}</h2><div>${qa()}</div></section>
 </main><footer><div class="wrap row">${brand}<nav>${links()}</nav><a href="#dashboard">${t('Личный кабинет','My account')}</a></div></footer>`
}
function modal(title,body){
 dialog.innerHTML=`<div class="row modalhead"><h2 id="modal-title">${title}</h2><button class="icon" aria-label="${t('Закрыть','Close')}" data-action="close">${I('x',22)}</button></div>${body}`
 if(!dialog.open)dialog.showModal()
}
function download(){
 const name=clients[client],repo=client?name:name+'-Releases'
 const base='https://github.com/l0nelynx/'+repo+'/releases/latest/download/'
 const files=[
 [[t('Установщик','Installer')+' · x64',name+'-win-x64.exe'],['Portable · x64',name+'-win-x64.zip']],
 [['Apple Silicon',name+'-mac-arm64.dmg'],['Intel',name+'-mac-x64.dmg']],
 [['AppImage · x64',name+'-linux-x86_64.AppImage'],['Debian / Ubuntu',name+'-linux-amd64.deb']],
 ['universal','arm64-v8a','armeabi-v7a','x86_64'].map(a=>[a==='universal'?t('Универсальная','Universal'):a,'app-direct-'+(client?'open':'proprietary')+'-'+a+'-release.apk'])
 ][os]
 modal(t('Скачать ','Download ')+name,`<div class="osgrid">${platforms.map((p,i)=>button('os'+i,I(logos[i])+p,'os '+(os===i?'selected':''))).join('')}</div>
 <div class="files">${files.map(([label,file])=>`<a href="${base+file}" rel="noopener noreferrer" target="_blank">${label}<small>.${file.split('.').pop()}</small>${I('download',18)}</a>`).join('')}</div>
 <p class="hint">${t('Файлы из последнего релиза на GitHub.','Files from the latest GitHub release.')} ${client?'':t('Зарегистрируйтесь в приложении, чтобы получить 14 дней бесплатно.','Sign up in the app for 14 days free.')}</p>`)
}
function setup(existing=false){
 const steps=existing?[
 t('Откройте персональную ссылку, полученную после оплаты.','Open the personal link you received after payment.'),
 t('Установите клиент и добавьте подписку по инструкции на странице. Вход в аккаунт можно пропустить.','Install a client and follow the instructions on your subscription page to import it. Signing in is optional.'),
 t('Выберите сервер и включите VPN.','Choose a server and turn on the VPN.')
 ]:[t('Скачайте CheezyVPN для своей системы.','Download CheezyVPN for your device.'),t('Зарегистрируйтесь в приложении, чтобы получить 14 дней бесплатно.','Create an account in the app to get a 14-day trial.'),t('Выберите сервер и включите VPN.','Choose a server and switch on the VPN.')]
 modal(guide(),`<div class="switch">${button('guide',t('Впервые','New user'),existing?'':'selected')}${button('existing',t('Есть подписка','Existing plan'),existing?'selected':'')}</div><ol>${steps.map(s=>'<li>'+s+'</li>').join('')}</ol>${button('download0',I('download')+getApp(),'btn primary')}`)
}
function team(){
 modal(t('Для команд','For teams'),`<p>${t('Подготовьте заявку на подключение команды. В демоверсии текст можно скопировать, отправка отключена.','Draft a team access request. You can copy the text in this demo. Nothing will be sent.')}</p><form id="request"><label>${t('Цель','Goal')}<input required maxlength="120" placeholder="${t('Доступ для команды','Team access')}"></label><label>${t('Описание','Details')}<textarea required maxlength="1000" placeholder="${t('Сколько сотрудников и устройств?','How many people and devices?')}"></textarea></label><label>${t('Контакт','Contact')}<input required maxlength="100" placeholder="Telegram / Email"></label><button class="btn primary">${I('copy',17)}${t('Скопировать заявку','Copy request')}</button></form>`)
}

const demo = () => ({
 plans:[{name:'CheezyVPN Plus',days:24,used:38.6,limit:100},{name:'CheezyVPN Max',days:52,used:81.3,limit:0}],
 devices:[['laptop','MacBook Air','macOS 15.4'],['smartphone','Google Pixel 9','Android 15'],['laptop','ThinkPad X1','Windows 11']],
 active:0
})
let model=demo()
const plan=()=>model.plans[model.active]
const date=(days)=>{const d=new Date();d.setDate(d.getDate()+days);return d.toLocaleDateString(en?'en-GB':'ru-RU',{day:'numeric',month:'long',year:'numeric'})}
const menuItems=()=>[
 ['dashboard','layout-dashboard',t('Обзор','Overview')],['plans','layers',t('Подписки','Subscriptions')],
 ['devices','monitor-smartphone',t('Устройства','Devices')],['support','headset',t('Помощь','Help')],['settings','settings',t('Настройки','Settings')]
]
const config=()=>t('Настроить VPN','Set up VPN')
const renew=()=>t('Продлить','Renew')
function remaining(days){
 if(en)return days+' days left'
 const form=new Intl.PluralRules('ru').select(days)
 return ({one:'Остался ',few:'Осталось ',many:'Осталось '})[form]+days+({one:' день',few:' дня',many:' дней'})[form]
}
const num=n=>n.toLocaleString(en?'en':'ru')
function overview(){
 const p=plan()
 return `<article class="panel subscription"><div class="slice" aria-hidden="true"><canvas class="world" width="1000" height="1000"></canvas></div><div class="status">${I('circle-check',17)}${t('Подписка активна','Subscription active')}</div>
 <h2>${p.name}</h2><p>${t('До ','Until ')+date(p.days)} · ${remaining(p.days)}</p>
 <div class="actions">${button('existing',I('sliders-horizontal',18)+config(),'btn primary')}${button('renew',I('calendar-days',18)+renew())}</div></article>
 <div class="pair"><div class="panel metric"><div class="metalabel">${I('arrow-down-up',18)}${t('Трафик','Traffic')}</div><h3>${num(p.used)} ${t('ГБ','GB')} <small>${p.limit?'/ '+p.limit+t(' ГБ',' GB'):t('без лимита','unlimited')}</small></h3>${p.limit?`<progress value="${p.used}" max="${p.limit}"></progress>`:''}</div>
 <a href="#devices" class="panel metric"><div class="metalabel">${I('monitor-smartphone',19)}${t('Устройства','Devices')}</div><h3>${model.devices.length}</h3><span class="accent">${t('Управление устройствами','Manage devices')}</span></a></div>
 ${deviceList(true)}`
}
function deviceList(short=false){
 return `<div class="panel list">${short?`<div class="row"><h3>${t('Мои устройства','My devices')}</h3><a href="#devices" class="accent">${t('Все','View all')}</a></div>`:''}
 ${model.devices.slice(0,short?2:undefined).map(([icon,name,system],i)=>`<div class="item"><div class="mark">${I(icon,22)}</div><div>${name}<span>${system}</span></div>${short?'':`<button class="icon" data-action="remove${i}" aria-label="${t('Убрать ','Remove ')+name}">${I('trash-2',18)}</button>`}</div>`).join('')||`<p>${t('Устройств пока нет','No devices yet')}</p>`}
 ${!short?`<p class="hint">${t('Устройство появится здесь после первого подключения.','Devices appear here after their first connection.')}</p>${button('existing',I('plus',18)+t('Подключить устройство','Connect a device'))}`:''}</div>`
}
function plans(){
 return model.plans.map((p,i)=>`<article class="panel plan"><div class="row"><h3>${p.name}</h3>${model.active===i?'<span class="accent">'+t('Основная','Primary')+'</span>':''}</div>
 <p>${t('Активна до ','Active until ')+date(p.days)}</p><div class="actions">${button('renew'+i,renew(),'btn primary')}${model.active!==i?button('primary'+i,t('Сделать основной','Set as primary')):button('existing',config())}</div></article>`).join('')
}
function showRenew(i){
 const p=model.plans[i]
 modal(t('Продление','Renewal'),`<h3>${p.name}</h3><p>${t('Выберите срок. Это пример продления без списания денег.','Choose a term. This is a demo renewal with no charge.')}</p><div class="files">${[30,90,180].map(d=>button('extend'+i+'-'+d,'+ '+d+t(' дней',' days')+`<span>${t('до ','until ')+date(p.days+d)}</span>`,'')).join('')}</div>`)
}
function dashboard(page){
 const items=menuItems(),title=items.find(a=>a[0]===page)[2]
 const tabs=items.map(([id,icon,label])=>`<a href="#${id}" ${page===id?'aria-current="page"':''}>${I(icon,20)}${label}</a>`).join('')
 const body={dashboard:overview,plans,devices:deviceList,support:()=>`<div class="panel list">${qa()}<div class="actions">${button('guide',I('book-open',18)+guide())}${button('download0',I('download',18)+getApp())}</div></div>`,settings:()=>`<div class="panel list"><div class="row"><h3>${t('Язык','Language')}</h3>${lang('settings')}</div><div class="row"><p>${t('Восстановить демоданные','Restore sample data')}</p>${button('reset',I('refresh-cw',17)+t('Сбросить','Reset'))}</div></div>`}
 return `<div class="dash"><aside>${brand}<nav>${tabs}</nav><a class="exit" href="#home">${I('log-out')}${t('На главную','Home')}</a></aside><div class="workspace">
 <header class="row"><a class="homelink" href="#home"><img src="logo.svg" alt="${t('На главную','Home')}" width="36"></a><span class="crumb">${t('Личный кабинет','My account')}</span><span class="demo">${t('Деморежим','Demo mode')}</span><div class="tools">${lang()}<a class="avatar" href="#settings" aria-label="${t('Настройки','Settings')}">A</a><span>alex@example.com</span></div></header>
 <main><div class="row heading"><h1>${title}</h1>${page==='dashboard'?button('switch',t('Мои подписки','My plans')+I('chevron-down',16)):''}</div>${body[page]()}</main>
 <nav class="bottom">${tabs}</nav></div></div>`
}
function render(scroll=false){
 const page=location.hash.slice(1)
 const dash=menuItems().some(([id])=>id===page)
 document.documentElement.lang=en?'en':'ru'
 document.title=(dash?t('Личный кабинет','My account'):'CheezyVPN')+' · Cheeze Networks'
 dialog.close()
 root.innerHTML=dash?dashboard(page):landing()
 rotation.mount(root.querySelector('.world'))
 if(scroll) {
  const section=document.getElementById(page)
  if(section)section.scrollIntoView()
  else window.scrollTo(0,0)
 }
}
let timer
function toast(message){
 const box=document.querySelector('#notice')
 box.textContent=message
 clearTimeout(timer)
 timer=setTimeout(()=>box.textContent='',3000)
}
document.addEventListener('click',e=>{
 const picker=e.target.closest('.language-picker')
 root.querySelectorAll('.language-picker[open]').forEach(openPicker=>{
  if(openPicker!==picker)openPicker.open=false
 })
 const language=e.target.closest('button[data-language]')?.dataset.language
 if(language){
  en=language==='en'
  localStorage.setItem('cheeze-language',language)
  const pickerId=picker.id
  render()
  document.getElementById(pickerId).querySelector('summary').focus()
  return
 }
 if(e.target===dialog){
  const b=dialog.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
 }
 if(e.target.closest('a[href^="#"]'))dialog.close()
 const act=e.target.closest('button')?.dataset.action
 if(!act)return
 const i=+act.slice(-1)
 if(act==='close')dialog.close()
 if(act==='menu')modal(t('Меню','Menu'),'<nav class="mobilemenu">'+links()+'</nav>')
 if(act.startsWith('download')||act==='trial'){client=i||0;os=platform();download()}
 if(act.startsWith('platform')){os=i;client=0;download()}
 if(act.startsWith('os')){os=i;download();dialog.querySelector('.selected').focus()}
 if(act==='guide'||act==='existing')setup(act==='existing')
 if(act==='team')team()
 if(act==='switch')modal(t('Основная подписка','Primary subscription'),'<div class="files">'+model.plans.map((p,j)=>button('primary'+j,p.name+(j===model.active?I('check'):''),'')).join('')+'</div>')
 if(act.startsWith('primary')){model.active=i;render()}
 if(act.startsWith('renew'))showRenew(act==='renew'?model.active:i)
 if(act.startsWith('extend')){
  const [id,days]=act.slice(6).split('-').map(Number)
  model.plans[id].days+=days
  render()
  toast(t('В демоверсии подписка продлена до ','Demo plan extended until ')+date(model.plans[id].days))
 }
 if(act.startsWith('remove'))modal(t('Удалить устройство?','Remove device?'),`<p>${model.devices[i][1]}</p><div class="actions">${button('delete'+i,t('Удалить','Remove'),'btn danger')}${button('close',t('Отмена','Cancel'))}</div>`)
 if(act.startsWith('delete')){model.devices.splice(i,1);render()}
 if(act==='reset'){model=demo();render();toast(t('Демоданные восстановлены','Sample data restored'))}
})
root.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 const picker=e.target.closest('.language-picker[open]')
 if(!picker)return
 picker.open=false
 picker.querySelector('summary').focus()
})
root.addEventListener('focusout',e=>{
 const picker=e.target.closest('.language-picker[open]')
 if(picker&&e.relatedTarget&&!picker.contains(e.relatedTarget))picker.open=false
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 const values=[...e.target.querySelectorAll('input,textarea')].map(el=>el.value.trim()).join('\n')
 try{await navigator.clipboard.writeText(values);dialog.close();toast(t('Текст скопирован','Copied'))}
 catch{modal(t('Скопируйте текст','Copy your request'),'<textarea readonly></textarea>');dialog.querySelector('textarea').value=values;dialog.querySelector('textarea').select()}
})
window.addEventListener('hashchange',()=>render(true))
render(true)
