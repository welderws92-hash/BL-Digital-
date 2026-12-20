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
 if(id==='products'){const target=[...document.querySelectorAll('.tab')].find(x=>/Produtos/i.test(x.textContent));if(target)target.click();else alert('A área Produtos já está disponível no menu principal.');return}if(id==='lots'||id==='equipment'||id==='workorders'||id==='suppliers'){openGeneric(id);return}if(id==='reports'){openReports();return}if(id==='branches'){openBranches();return}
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


const DATA_KEY='BLDigital_ModuleData_v1';
let moduleData=(()=>{try{const v=JSON.parse(localStorage.getItem(DATA_KEY)||'{}');return v&&typeof v==='object'?v:{}}catch{return{}}})();
const SCHEMAS={
lots:{title:'Lotes e validade',fields:[['product','Produto','text'],['code','Código do lote','text'],['quantity','Quantidade','number'],['unit','Unidade','unit'],['expiry','Validade','date'],['location','Localização','text'],['supplier','Fornecedor','text']],status:['Disponível','Reservado','Vencido','Baixado']},
equipment:{title:'Ferramentas e equipamentos',fields:[['name','Equipamento','text'],['code','Patrimônio / código','text'],['category','Categoria','text'],['location','Localização','text'],['responsible','Responsável','text'],['condition','Condição','condition'],['due','Previsão de devolução','date']],status:['Disponível','Emprestado','Em manutenção','Baixado']},
workorders:{title:'Ordens de serviço',fields:[['title','Serviço solicitado','text'],['asset','Equipamento / setor','text'],['requester','Solicitante','text'],['assigned','Responsável','text'],['priority','Prioridade','priority'],['due','Prazo','date'],['description','Descrição','textarea']],status:['Aberta','Em andamento','Aguardando','Concluída','Cancelada']},
suppliers:{title:'Controle de fornecedores',fields:[['name','Razão social / nome','text'],['document','CNPJ / CPF','text'],['contact','Contato','text'],['phone','Telefone','tel'],['email','E-mail','email'],['address','Endereço','text'],['category','Produtos / serviços','text'],['notes','Observações','textarea']],status:['Ativo','Inativo','Em avaliação']}
};
const DATA_ID=()=> 'reg-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
function records(id){return scopedRecords(id)}
function saveRecords(){localStorage.setItem(DATA_KEY,JSON.stringify(moduleData))}
function fieldInput(f,v=''){const [key,label,type]=f;let t=type==='textarea'?'textarea':type==='unit'?'select':type==='condition'?'select':type==='priority'?'select':type;let opts=type==='unit'?['unidade','caixa','pallet','kg']:type==='condition'?['Novo','Bom','Regular','Danificado']:type==='priority'?['Baixa','Normal','Alta','Urgente']:[];return '<label class="field" style="min-width:0;flex:1"><span>'+esc(label)+'</span>'+(t==='textarea'?'<textarea data-field="'+key+'" rows="2">'+esc(v)+'</textarea>':t==='select'?'<select data-field="'+key+'">'+opts.map(o=>'<option '+(o===v?'selected':'')+'>'+o+'</option>').join('')+'</select>':'<input type="'+t+'" data-field="'+key+'" value="'+esc(v)+'" '+(type==='number'?'min="0" step="any"':'')+'></label>'}

function scopedRecords(id){
 const scope=(db.company||'')+'::'+(db.branch||'');
 const key=scope+'::'+id;
 if(!Array.isArray(moduleData[key]))moduleData[key]=[];
 return moduleData[key];
}
function openGeneric(id){
 const schema=SCHEMAS[id],host=$('blWorkspace');if(!schema||!host)return;
 host.innerHTML='<div class="card"><div class="row" style="justify-content:space-between;align-items:center"><div><h3 class="section-title">'+schema.title+'</h3><p class="sub">Registros separados por empresa e filial, com histórico de operações.</p></div><button class="btn secondary small" id="modExport">Exportar dados</button></div><input id="modSearch" placeholder="Pesquisar..." style="width:100%;margin:8px 0"><div id="modAlerts"></div><div id="modRows" class="products"></div></div><div class="card"><h3 class="section-title" id="modFormTitle">Novo registro</h3><form id="modForm"><div class="row" style="flex-wrap:wrap;align-items:flex-start">'+schema.fields.map(f=>fieldInput(f)).join('')+'</div><div class="row" style="margin-top:10px"><button class="btn" type="submit">Salvar registro</button><button class="btn ghost" type="button" id="modCancel">Limpar</button></div></form></div>';
 let editingId=null;const form=$('modForm'),rows=$('modRows');
 const history=(r,action,detail)=>{r.audit=r.audit||[];r.audit.unshift({at:new Date().toISOString(),action,detail})};
 function draw(){
  const q=($('modSearch').value||'').toLocaleLowerCase('pt-BR'),arr=scopedRecords(id);
  const alerts=id==='lots'?arr.filter(r=>r.expiry&&((new Date(r.expiry+'T23:59:59')-Date.now())/86400000)<=30):[];
  $('modAlerts').innerHTML=alerts.length?'<div class="card"><b>Alertas de validade (30 dias ou vencidos)</b><div class="pmeta">'+alerts.map(r=>esc(r.product)+' — '+esc(r.code)+' — '+new Date(r.expiry+'T00:00:00').toLocaleDateString('pt-BR')).join('<br>')+'</div></div>':'';
  rows.innerHTML=arr.filter(r=>JSON.stringify(r).toLocaleLowerCase('pt-BR').includes(q)).map(r=>{
   const title=r[schema.fields[0][0]]||'Registro';
   let actions='<button class="btn secondary small" data-edit="'+r.id+'">Editar</button>';
   if(id==='equipment'&&r.status!=='Emprestado')actions+='<button class="btn secondary small" data-loan="'+r.id+'">Emprestar</button>';
   if(id==='equipment'&&r.status==='Emprestado')actions+='<button class="btn secondary small" data-return="'+r.id+'">Devolver</button>';
   if(id==='workorders'&&r.status!=='Concluída'&&r.status!=='Cancelada')actions+='<button class="btn secondary small" data-advance="'+r.id+'">Avançar etapa</button>';
   actions+='<button class="btn ghost small" data-audit="'+r.id+'">Histórico</button><button class="btn ghost small" data-delete="'+r.id+'">Excluir</button>';
   return '<article class="product"><div style="width:100%"><div class="row" style="justify-content:space-between"><b>'+esc(title)+'</b><span class="pmeta">'+esc(r.status||schema.status[0])+'</span></div><div class="pmeta">'+schema.fields.slice(1).map(f=>esc(f[1])+': '+esc(r[f[0]]||'—')).join(' · ')+'</div>'+(id==='equipment'&&r.loanTo?'<div class="pmeta">Com: '+esc(r.loanTo)+' · Desde: '+new Date(r.loanAt).toLocaleString('pt-BR')+'</div>':'')+(id==='workorders'&&r.checklist?.length?'<div class="pmeta">Checklist: '+r.checklist.filter(x=>x.done).length+'/'+r.checklist.length+' concluídos</div>':'')+'<div class="row" style="margin-top:8px;flex-wrap:wrap">'+actions+'</div></div></article>'
  }).join('')||'<div class="empty">Nenhum registro encontrado. Cadastre o primeiro usando o formulário.</div>';
 }
 function clear(){editingId=null;form.reset();$('modFormTitle').textContent='Novo registro'}
 form.onsubmit=e=>{e.preventDefault();const data={};form.querySelectorAll('[data-field]').forEach(el=>data[el.dataset.field]=el.value.trim());if(!data[schema.fields[0][0]])return alert('Preencha '+schema.fields[0][1]+'.');const arr=scopedRecords(id);if(editingId){const r=arr.find(x=>x.id===editingId);if(r){Object.assign(r,data,{updatedAt:new Date().toISOString()});history(r,'Edição','Dados cadastrais atualizados')}}else{const r={id:DATA_ID(),...data,status:schema.status[0],createdAt:new Date().toISOString(),audit:[]};history(r,'Cadastro','Registro criado');arr.unshift(r)}saveRecords();clear();draw()};
 rows.onclick=e=>{
  const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]'),loan=e.target.closest('[data-loan]'),ret=e.target.closest('[data-return]'),adv=e.target.closest('[data-advance]'),aud=e.target.closest('[data-audit]');
  const arr=scopedRecords(id);
  if(edit){const r=arr.find(x=>x.id===edit.dataset.edit);if(!r)return;editingId=r.id;form.querySelectorAll('[data-field]').forEach(el=>el.value=r[el.dataset.field]??'');$('modFormTitle').textContent='Editar registro';form.scrollIntoView({behavior:'smooth',block:'center'})}
  if(del){const r=arr.find(x=>x.id===del.dataset.delete);if(r&&confirm('Excluir este registro? O histórico será removido junto.')){moduleData[(db.company||'')+'::'+(db.branch||'')+'::'+id]=arr.filter(x=>x.id!==r.id);saveRecords();draw()}}
  if(loan){const r=arr.find(x=>x.id===loan.dataset.loan);if(!r)return;const person=prompt('Nome de quem está retirando:');if(!person?.trim())return;r.loanTo=person.trim();r.loanAt=new Date().toISOString();r.status='Emprestado';history(r,'Empréstimo','Retirado por '+r.loanTo);saveRecords();draw()}
  if(ret){const r=arr.find(x=>x.id===ret.dataset.return);if(!r)return;history(r,'Devolução','Devolvido por '+(r.loanTo||'responsável'));r.loanTo='';r.loanAt=null;r.status='Disponível';saveRecords();draw()}
  if(adv){const r=arr.find(x=>x.id===adv.dataset.advance);if(!r)return;const steps=['Aberta','Em andamento','Aguardando','Concluída'];r.status=steps[(steps.indexOf(r.status)+1)%steps.length];history(r,'Mudança de etapa','Nova situação: '+r.status);saveRecords();draw()}
  if(aud){const r=arr.find(x=>x.id===aud.dataset.audit);if(r)alert((r.audit||[]).map(x=>new Date(x.at).toLocaleString('pt-BR')+' — '+x.action+': '+x.detail).join('\n')||'Sem histórico.')}
 };
 rows.onchange=e=>{const rid=e.target.dataset.status;if(!rid)return;const r=scopedRecords(id).find(x=>x.id===rid);if(r){const old=r.status;r.status=e.target.value;r.updatedAt=new Date().toISOString();history(r,'Mudança de situação',old+' → '+r.status);saveRecords();draw()}};
 $('modSearch').oninput=draw;$('modCancel').onclick=clear;
 $('modExport').onclick=()=>exportJson(schema.title,scopedRecords(id));
 draw();
}

function exportJson(name,data){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}

function openReports(){
 const host=$('blWorkspace');if(!host)return;
 const inv=invDB.inventories,allItems=inv.flatMap(x=>x.items||[]),divs=allItems.filter(x=>x.second!==null);
 const stats=[['Inventários',inv.length],['Itens cadastrados em inventários',allItems.length],['Segundas contagens',divs.length],['Divergências diferentes de zero',divs.filter(x=>Number(x.second)!==Number(x.first||0)+Number(x.moves||0)).length],['Lotes',records('lots').length],['Equipamentos',records('equipment').length],['Ordens de serviço',records('workorders').length],['Fornecedores',records('suppliers').length]];
 host.innerHTML='<div class="card"><h3 class="section-title">Relatórios avançados</h3><p class="sub">Indicadores da empresa e filial selecionadas.</p><div class="products">'+stats.map(x=>'<article class="product"><b>'+esc(x[0])+'</b><span>'+x[1]+'</span></article>').join('')+'</div><h4>Divergências</h4><div class="products">'+divs.map(x=>'<article class="product"><b>'+esc(x.name)+'</b><span>1ª: '+Number(x.first||0)+' · Mov.: '+Number(x.moves||0)+' · 2ª: '+Number(x.second||0)+' · Dif.: '+(Number(x.second)-Number(x.first||0)-Number(x.moves||0))+' '+esc(x.unit)+'</span></article>').join('')+'</div><div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn secondary" id="reportJson">Exportar relatório JSON</button><button class="btn secondary" id="reportCsv">Exportar indicadores CSV</button></div></div>';
 $('reportJson').onclick=()=>exportJson('relatorio-bl-digital',{generatedAt:new Date().toISOString(),company:co()?.name,branch:br()?.name,inventory:inv,modules:{lots:records('lots'),equipment:records('equipment'),workorders:records('workorders'),suppliers:records('suppliers')}});
 $('reportCsv').onclick=()=>{const csv=['Indicador;Valor',...stats.map(x=>x[0]+';'+x[1])].join('\n');downloadText('relatorio-bl-digital.csv','text/csv;charset=utf-8', '\ufeff'+csv)};
}
function downloadText(name,type,content){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}


function openBranches(){
 const host=$('blWorkspace');if(!host)return;
 host.innerHTML='<div class="card"><h3 class="section-title">Controle de filiais</h3><p class="sub">Cadastro, seleção, módulos por filial e transferência registrada de estoque.</p><div id="branchRows"></div><div class="row" style="margin-top:12px;flex-wrap:wrap"><input id="branchNewName" placeholder="Nome da nova filial"><button class="btn" id="branchCreate">Criar filial</button></div></div><div class="card"><h3 class="section-title">Transferência entre filiais</h3><div class="row" style="flex-wrap:wrap"><select id="transferFrom"></select><select id="transferTo"></select><input id="transferProduct" placeholder="Produto / código"><input id="transferQty" type="number" min="0.001" step="any" placeholder="Quantidade"><select id="transferUnit"><option>unidade</option><option>caixa</option><option>pallet</option><option>kg</option></select><button class="btn" id="transferCreate">Registrar transferência</button></div><div id="transferHistory"></div></div>';
 const draw=()=>{const branches=co()?.branches||[];$('branchRows').innerHTML=branches.map(b=>'<article class="product"><div style="width:100%"><b>'+esc(b.name)+'</b><div class="pmeta">Módulos ativos: '+(b.modules||[]).length+'</div><div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="btn secondary small" data-selectbranch="'+b.id+'">Selecionar</button><button class="btn ghost small" data-renamebranch="'+b.id+'">Renomear</button></div></div></article>').join('');['transferFrom','transferTo'].forEach(id=>$(id).innerHTML=branches.map(b=>'<option value="'+b.id+'">'+esc(b.name)+'</option>').join(''));const tx=moduleData.transfers||[];$('transferHistory').innerHTML=tx.slice().reverse().map(t=>'<div class="pmeta" style="padding:6px 0">'+new Date(t.at).toLocaleString('pt-BR')+' — '+esc(t.product)+': '+t.quantity+' '+esc(t.unit)+' ('+esc(t.fromName)+' → '+esc(t.toName)+')</div>').join('')||'<div class="pmeta">Nenhuma transferência registrada.</div>'};
 $('branchCreate').onclick=()=>{const n=$('branchNewName').value.trim();if(!n)return alert('Informe o nome da filial.');const b={id:uid(),name:n,modules:[]};co().branches.push(b);db.branch=b.id;persist();draw()};
 $('branchRows').onclick=e=>{const sel=e.target.closest('[data-selectbranch]'),ren=e.target.closest('[data-renamebranch]');if(sel){db.branch=sel.dataset.selectbranch;persist();draw()}if(ren){const b=co().branches.find(x=>x.id===ren.dataset.renamebranch),n=prompt('Novo nome da filial:',b?.name||'');if(n?.trim()&&b){b.name=n.trim();persist();draw()}}};
 $('transferCreate').onclick=()=>{const from=$('transferFrom').value,to=$('transferTo').value,product=$('transferProduct').value.trim(),quantity=Number($('transferQty').value),unit=$('transferUnit').value;if(!from||!to||from===to)return alert('Selecione filiais diferentes.');if(!product||!(quantity>0))return alert('Informe produto e quantidade válida.');moduleData.transfers=moduleData.transfers||[];const bs=co().branches;moduleData.transfers.push({id:DATA_ID(),at:new Date().toISOString(),from,to,fromName:bs.find(x=>x.id===from)?.name,toName:bs.find(x=>x.id===to)?.name,product,quantity,unit,company:db.company});saveRecords();$('transferProduct').value='';$('transferQty').value='';draw()};
 draw();
}


function init(){mount();render()} if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();