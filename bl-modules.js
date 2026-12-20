/* BL Digital — configuração de módulos por empresa e filial */
(()=>{'use strict';
const KEY='BLDigital_Modules_v1';
const MODS=[
{id:'products',name:'Produtos e materiais',desc:'Cadastro, consulta, unidades, códigos e movimentações.'},
{id:'inventory',name:'Inventários e contagens',desc:'Contagens, conferência, faltas, sobras e divergências.'},
{id:'lots',name:'Lotes e validade',desc:'Rastreamento de lotes, validade e alertas.'},
{id:'equipment',name:'Ferramentas e equipamentos',desc:'Cadastro, localização, responsável, empréstimo e devolução.'},
{id:'workorders',name:'Ordens de serviço',desc:'Abertura, atribuição, acompanhamento e conclusão.'},
{id:'suppliers',name:'Controle de fornecedores',desc:'Cadastro, contatos, documentos e relacionamento.'},
{id:'reports',name:'Relatórios avançados',desc:'Indicadores, histórico, divergências e exportações.'},
{id:'branches',name:'Controle de filiais',desc:'Unidades, depósitos, permissões e visão consolidada.'}
];
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=()=>{try{let x=JSON.parse(localStorage.getItem(KEY)||'null');return x&&Array.isArray(x.companies)?x:{companies:[],company:null,branch:null}}catch{return{companies:[],company:null,branch:null}}};
let db=read(); const uid=()=> 'bl-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
const co=()=>db.companies.find(x=>x.id===db.company)||null, br=()=>co()?.branches.find(x=>x.id===db.branch)||null;
function persist(){localStorage.setItem(KEY,JSON.stringify(db));render()}
function mount(){
const nav=document.querySelector('.tabs'),main=document.querySelector('.main');if(!nav||!main||$('panel-blmodules'))return;
const tab=document.createElement('button');tab.className='tab';tab.dataset.tab='blmodules';tab.innerHTML='<span>▦</span>Módulos';nav.appendChild(tab);
const panel=document.createElement('section');panel.className='panel';panel.id='panel-blmodules';
panel.innerHTML='<div class="card"><h2 class="section-title">Módulos do BL Digital</h2><p class="sub">Selecione os módulos disponíveis por empresa e filial. Essa configuração fica separada dos dados atuais do catálogo e do histórico.</p><div class="field"><label>Empresa</label><select id="blCompany"></select></div><div class="field"><label>Filial</label><select id="blBranch"></select></div><div class="row"><input id="blNewCompany" placeholder="Nome da empresa"><button class="btn secondary" id="blAddCompany">Adicionar empresa</button></div><div class="row" style="margin-top:8px"><input id="blNewBranch" placeholder="Nome da filial"><button class="btn secondary" id="blAddBranch">Adicionar filial</button></div></div><div class="card"><h2 class="section-title">Módulos disponíveis</h2><p class="sub">Ative os módulos adequados ao segmento e à operação desta filial.</p><div id="blChoices" class="products"></div><div class="row" style="margin-top:12px"><button class="btn" id="blSave">Salvar seleção</button><button class="btn ghost" id="blAll">Selecionar todos</button></div></div><div class="card"><h2 class="section-title">Área de trabalho</h2><p class="sub">Módulos habilitados para a filial selecionada.</p><div id="blWorkspace" class="products"></div></div>';
main.appendChild(panel);
nav.addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b||b.dataset.tab!=='blmodules')return;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x===panel));render()});
panel.addEventListener('click',e=>{
if(e.target.id==='blAddCompany'){const n=$('blNewCompany').value.trim();if(!n)return alert('Informe o nome da empresa.');const c={id:uid(),name:n,branches:[]};db.companies.push(c);db.company=c.id;db.branch=null;$('blNewCompany').value='';persist()}
if(e.target.id==='blAddBranch'){const c=co(),n=$('blNewBranch').value.trim();if(!c)return alert('Cadastre uma empresa primeiro.');if(!n)return alert('Informe o nome da filial.');const b={id:uid(),name:n,modules:[]};c.branches.push(b);db.branch=b.id;$('blNewBranch').value='';persist()}
if(e.target.id==='blSave'){const b=br();if(!b)return alert('Selecione uma filial.');b.modules=Array.from(panel.querySelectorAll('[data-mod]:checked')).map(x=>x.dataset.mod);persist();alert('Seleção de módulos salva para esta filial.')}
if(e.target.id==='blAll')panel.querySelectorAll('[data-mod]').forEach(x=>x.checked=true);
const open=e.target.closest('[data-openmod]');if(open){const m=MODS.find(x=>x.id===open.dataset.openmod);alert(m.name+'\n\n'+m.desc+'\n\nAcesso habilitado nesta filial.')}
});
panel.addEventListener('change',e=>{if(e.target.id==='blCompany'){db.company=e.target.value;db.branch=co()?.branches[0]?.id||null;persist()}if(e.target.id==='blBranch'){db.branch=e.target.value;persist()}});
}
function render(){
const cs=$('blCompany'),bs=$('blBranch'),choices=$('blChoices'),work=$('blWorkspace');if(!cs||!bs||!choices||!work)return;
if(!db.companies.length){const b={id:uid(),name:'Matriz',modules:['products','inventory']},c={id:uid(),name:'Minha empresa',branches:[b]};db.companies=[c];db.company=c.id;db.branch=b.id;localStorage.setItem(KEY,JSON.stringify(db))}
if(!co())db.company=db.companies[0].id;const c=co();if(!c.branches.length)c.branches.push({id:uid(),name:'Matriz',modules:['products','inventory']});if(!br())db.branch=c.branches[0].id;
cs.innerHTML=db.companies.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===db.company?'selected':'')+'>'+esc(x.name)+'</option>').join('');
bs.innerHTML=c.branches.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===db.branch?'selected':'')+'>'+esc(x.name)+'</option>').join('');
const active=br()?.modules||[];
choices.innerHTML=MODS.map(m=>'<label class="product" style="display:flex;align-items:flex-start;gap:10px"><input type="checkbox" data-mod="'+m.id+'" '+(active.includes(m.id)?'checked':'')+' style="width:18px;height:18px;flex:0 0 auto;margin-top:2px"><span><b>'+esc(m.name)+'</b><span class="pmeta" style="display:block">'+esc(m.desc)+'</span></span></label>').join('');
work.innerHTML=MODS.filter(m=>active.includes(m.id)).map(m=>'<article class="product"><div><div class="pname">'+esc(m.name)+'</div><div class="pmeta">'+esc(m.desc)+'</div></div><button class="btn secondary small" data-openmod="'+m.id+'">Abrir</button></article>').join('')||'<div class="empty"><b>Nenhum módulo habilitado</b>Selecione os módulos acima e salve.</div>';
}
function init(){mount();render()} if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();