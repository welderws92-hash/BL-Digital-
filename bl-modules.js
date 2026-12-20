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
const open=e.target.closest('[data-openmod]');if(open){openModule(open.dataset.openmod)}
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

const INV_KEY='BLDigital_Inventory_v1';
let invDB=(()=>{try{const v=JSON.parse(localStorage.getItem(INV_KEY)||'null');return v&&Array.isArray(v.inventories)?v:{inventories:[]}}catch{return{inventories:[]}}})();
let currentInventory=null;
const invUid=()=> 'inv-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6);
function invPersist(){localStorage.setItem(INV_KEY,JSON.stringify(invDB));renderInventory()}
function openModule(id){
 const m=MODS.find(x=>x.id===id);if(!m)return;
 if(id!=='inventory'){alert(m.name+'\\n\\n'+m.desc+'\\n\\nEste módulo está habilitado; suas telas operacionais serão implementadas em etapas.');return}
 const host=$('blWorkspace');if(!host)return;
 host.innerHTML='<div class="card" id="blInventoryApp"><div class="row" style="justify-content:space-between;align-items:center"><div><h3 class="section-title">Inventários e contagens</h3><p class="sub">Inventários separados, contagens editáveis e histórico local.</p></div><button class="btn secondary small" id="invNew">Novo inventário</button></div><div class="field"><label>Inventário</label><select id="invSelect"></select></div><div id="invDetail"></div></div>';
 $('invNew').onclick=()=>{const name=prompt('Nome do inventário:','Inventário '+new Date().toLocaleDateString('pt-BR'));if(!name||!name.trim())return;const x={id:invUid(),name:name.trim(),createdAt:new Date().toISOString(),status:'aberto',items:[],events:[]};invDB.inventories.unshift(x);currentInventory=x.id;invPersist()};
 $('invSelect').onchange=e=>{currentInventory=e.target.value;renderInventory()};renderInventory();
}
function renderInventory(){
 const sel=$('invSelect'),detail=$('invDetail');if(!sel||!detail)return;
 sel.innerHTML='<option value="">Selecione um inventário</option>'+invDB.inventories.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===currentInventory?'selected':'')+'>'+esc(x.name)+' — '+(x.status==='fechado'?'Fechado':'Aberto')+'</option>').join('');
 const inv=invDB.inventories.find(x=>x.id===currentInventory);
 if(!inv){detail.innerHTML='<div class="empty">Crie ou selecione um inventário para começar.</div>';return}
 detail.innerHTML='<div class="row" style="justify-content:space-between"><b>'+esc(inv.name)+'</b><span class="pmeta">'+(inv.status==='fechado'?'FECHADO':'EM ANDAMENTO')+'</span></div><div class="row" style="margin:10px 0;flex-wrap:wrap"><input id="invName" placeholder="Produto ou código"><select id="invUnit"><option value="unidade">Unidade</option><option value="caixa">Caixa</option><option value="pallet">Pallet</option><option value="kg">Kg</option></select><button class="btn secondary" id="invAdd">Adicionar item</button></div><div class="sub">A primeira contagem, as movimentações e a segunda contagem ficam preservadas separadamente.</div><div id="invItems" class="products"></div><div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn secondary" id="invExport">Exportar JSON</button><button class="btn ghost" id="invClose">'+(inv.status==='fechado'?'Reabrir':'Fechar')+' inventário</button></div><div class="sub" style="margin-top:12px">Histórico</div><div id="invEvents"></div>';
 const list=$('invItems');
 list.innerHTML=inv.items.map(it=>'<article class="product"><div style="width:100%"><div class="pname">'+esc(it.name)+'</div><div class="pmeta">Unidade: '+esc(it.unit)+' · Saldo após movimentações: '+(Number(it.first||0)+Number(it.moves||0))+' · 2ª contagem: '+(it.second===null?'—':it.second)+' · Divergência: '+(it.second===null?'—':Number(it.second)-(Number(it.first||0)+Number(it.moves||0)))+'</div><div class="row" style="margin-top:8px;flex-wrap:wrap"><label style="flex:1;min-width:90px">1ª contagem<input type="number" min="0" step="'+(it.unit==='kg'?'0.001':'1')+'" data-f="first" data-id="'+it.id+'" value="'+Number(it.first||0)+'"></label><label style="flex:1;min-width:90px">Movimentações (+/-)<input type="number" step="'+(it.unit==='kg'?'0.001':'1')+'" data-f="moves" data-id="'+it.id+'" value="'+Number(it.moves||0)+'"></label><label style="flex:1;min-width:90px">2ª contagem<input type="number" min="0" step="'+(it.unit==='kg'?'0.001':'1')+'" data-f="second" data-id="'+it.id+'" value="'+(it.second===null?'':it.second)+'" placeholder="Pendente"></label></div><div class="row" style="margin-top:6px"><button class="btn ghost small" data-zero="'+it.id+'">Zerar</button><button class="btn ghost small" data-del="'+it.id+'">Excluir item</button></div></div></article>').join('')||'<div class="empty">Nenhum item cadastrado.</div>';
 $('invAdd').onclick=()=>{if(inv.status==='fechado')return alert('Reabra o inventário para editar.');const name=$('invName').value.trim();if(!name)return alert('Informe o produto.');const it={id:invUid(),name,unit:$('invUnit').value,first:0,moves:0,second:null};inv.items.push(it);inv.events.unshift({at:new Date().toISOString(),text:'Item adicionado: '+name});invPersist()};
 list.onchange=e=>{const f=e.target.dataset.f,id=e.target.dataset.id;if(!f||!id)return;if(inv.status==='fechado')return alert('Reabra o inventário para editar.');const it=inv.items.find(x=>x.id===id);if(!it)return;const raw=e.target.value,n=raw===''&&f==='second'?null:Number(raw);if(n!==null&&!Number.isFinite(n))return;if(it.unit!=='kg'&&n!==null&&!Number.isInteger(n))return alert('Unidade, caixa e pallet aceitam apenas números inteiros.');const old=it[f];it[f]=n;inv.events.unshift({at:new Date().toISOString(),text:it.name+' — '+f+': '+old+' → '+n});invPersist()};
 list.onclick=e=>{if(inv.status==='fechado')return alert('Reabra o inventário para editar.');const z=e.target.closest('[data-zero]'),d=e.target.closest('[data-del]');if(z){const it=inv.items.find(x=>x.id===z.dataset.zero);if(it){it.first=0;it.moves=0;it.second=null;inv.events.unshift({at:new Date().toISOString(),text:'Quantidades zeradas: '+it.name});invPersist()}}if(d){const it=inv.items.find(x=>x.id===d.dataset.del);if(it&&confirm('Excluir '+it.name+'?')){inv.items=inv.items.filter(x=>x.id!==it.id);inv.events.unshift({at:new Date().toISOString(),text:'Item removido: '+it.name});invPersist()}}};
 $('invClose').onclick=()=>{inv.status=inv.status==='fechado'?'aberto':'fechado';inv.events.unshift({at:new Date().toISOString(),text:'Inventário '+inv.status});invPersist()};
 $('invExport').onclick=()=>{const blob=new Blob([JSON.stringify(inv,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(inv.name.replace(/[^a-z0-9_-]/gi,'_')||'inventario')+'.json';a.click();URL.revokeObjectURL(url)};
 $('invEvents').innerHTML=inv.events.slice(0,40).map(x=>'<div class="pmeta" style="padding:5px 0;border-bottom:1px solid var(--line)">'+new Date(x.at).toLocaleString('pt-BR')+' — '+esc(x.text)+'</div>').join('')||'<div class="pmeta">Sem movimentações.</div>';
}

function init(){mount();render()} if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();