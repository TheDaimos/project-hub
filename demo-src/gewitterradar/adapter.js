// Demo-only adapter; original release runtime is copied without modifications.
import release from './release.json' with {type:'json'};
const status=document.getElementById('status'), mount=document.getElementById('mount');
document.getElementById('version').textContent=release.label;
document.title='GewitterRadar · '+release.label+' · Demo';
const states={},center={latitude:52.52,longitude:13.405};
const stamp=()=>new Date().toISOString();
const put=(id,value,attributes={})=>states[id]={entity_id:id,state:String(value),attributes,last_changed:stamp(),last_updated:stamp()};
let card,sequence=0;
const scenarios={calm:{n:0,d:1},approach:{n:16,d:.65},near:{n:24,d:.09},away:{n:13,d:1.15}};
const profile={id:'a'.repeat(32),name:'Demo',revision:1,settings:{'gewitterradar-about-onboarding-version':'1','gewitterradar-pro-welcome-dismissed':'1','gewitterradar-first-steps-dismissed':'1'}};
const wind='weather.model.wind_10m.layer',temp='weather.model.temperature_2m.layer';
const cap=(id,phenomena,extra={})=>({id,enabled:true,available:true,domain:'weather',family:'model',phenomena,resource_types:['raster_tile'],spatial_contexts:['bbox'],title:'Demo · '+phenomena[0],...extra});
const catalog=[cap(wind,['wind']),cap(temp,['temperature']),cap('weather.point.wind_speed',['wind'],{family:'point',resource_types:['value'],spatial_contexts:['point']}),cap('weather.point.wind_direction',['wind'],{family:'point',resource_types:['value'],spatial_contexts:['point']})];
function grid(query,kind){
 const b=query.context?.bbox;if(!b||![b.south,b.north,b.west,b.east].every(Number.isFinite))return {status:'unavailable'};
 const nx=49,ny=37,latitudes=Array.from({length:ny},(_,i)=>b.south+i*(b.north-b.south)/(ny-1)),longitudes=Array.from({length:nx},(_,i)=>b.west+i*(b.east-b.west)/(nx-1)),u=[],v=[],values=[],valid_mask=[];
 for(const lat of latitudes)for(const lon of longitudes){u.push(9+5*Math.sin(lat*Math.PI/60));v.push(3*Math.cos(lon*Math.PI/180));values.push(285+8*Math.cos(lat*Math.PI/60)+3*Math.sin(lon*Math.PI/40));valid_mask.push(1)}
 const base={crs:'EPSG:4326',layout:'row_major_south_first',latitudes,longitudes,valid_mask,cyclic:b.east-b.west>=360};
 return {schema:'weather_router.consumer.'+kind+'_field.v2',contract_version:2,capability:query.capability,status:'ready',frame:{id:'demo-'+kind+'-'+JSON.stringify(b),capability:query.capability,unit:kind==='wind'?'m/s':'K',height_m:kind==='wind'?10:2,kind:'model_forecast',model:'Synthetic demo',model_run:stamp(),valid_at:stamp(),valid_until:new Date(Date.now()+600000).toISOString(),refresh_after_seconds:300,native_resolution_degrees:.25,coverage:b,provenance:{provider_id:'synthetic',attribution:'Simulierte Demodaten'},grid:kind==='wind'?{...base,u,v}:{...base,values},temperature_range_kelvin:{min:Math.min(...values),max:Math.max(...values)},advection:{status:'unavailable',unavailable:{code:'not_requested'}}}};
}
async function callWS(q){
 const type=q?.type||'';
 if(type.startsWith('gewitterradar/settings/')){if(type.endsWith('/patch')){for(const [k,v] of Object.entries(q.request?.changes||{})){if(v.after===null)delete profile.settings[k];else profile.settings[k]=v.after}profile.revision++}return {schema:1,settingsKeys:Object.keys(profile.settings),jsonSettingsKeys:[],recovery:false,profiles:[profile],profile}}
 if(type==='gewitterradar/setup_status')return {schema:'gewitterradar.setup-status.v1',blitzortungInstalled:true,trackerLinked:false,recorderExcluded:null,localTodoCreated:false};
 if(type.endsWith('/discovery'))return {schema:'weather_router.consumer.discovery.v1',contract:{name:'weather_router.consumer',supported_versions:[1,2]},router:{ready:true,enabled:true,status:'ready'}};
 if(type.endsWith('/capabilities'))return {schema:'weather_router.consumer.capabilities.v1',contract_version:1,capabilities:catalog};
 if(type.endsWith('/resolve_wind_field'))return grid(q,'wind');
 if(type.endsWith('/resolve_temperature_field'))return grid(q,'temperature');
 if(type.endsWith('/resolve')&&q.capability?.startsWith('weather.point.wind_')){const speed=q.capability.endsWith('speed');return {schema:'weather_router.consumer.resolution.v1',contract_version:1,capability:q.capability,status:'ready',resource:{type:'value',semantics:{quantity:speed?'wind_speed':'wind_from_direction',observation_kind:'forecast'},payload:{values:{[q.capability]:{value:speed?10:270,unit:speed?'m/s':'°',valid_at:stamp()}}}},provenance:{provider_id:'synthetic',attribution:'Demo'},routing:{},freshness:{stale:false}}}
 if(type.includes('weather_router'))return {status:'unavailable',capability:q.capability,unavailable:{code:'demo_not_implemented',message:'In dieser Demo nicht verfügbar'}};
 if(type==='gewitterradar/data_sources')return {schema:'gewitterradar.data-sources.v1',integrationInstalled:true,entries:[{loaded:true}],referenceTrackers:[]};
 if(type==='get_states')return Object.values(states);
 return {};
}
const connection=Object.assign(new EventTarget(),{connected:true,sendMessagePromise:callWS,subscribeMessage:async()=>()=>{}});
const hass={states,config:{...center,state:'RUNNING',location_name:'Berlin · Demo',time_zone:'Europe/Berlin',unit_system:{length:'km'}},locale:{language:'de'},language:'de',user:{id:'demo-'+release.tag,name:'Demo',is_admin:true},connection,callWS,callApi:async()=>[],callService:async(domain,service,data,target)=>{
 const ids=target?.entity_id||data?.entity_id||[];for(const id of Array.isArray(ids)?ids:[ids]){if(!id)continue;const old=states[id];let value=data?.value??data?.option??data?.state;if(service==='turn_on')value='on';if(service==='turn_off')value='off';if(service==='toggle')value=old?.state==='on'?'off':'on';if(value!==undefined)put(id,value,old?.attributes||{})}publish()
}};
function publish(){if(card)card.hass={...hass,states:{...states}}}
function helper(method,value,attributes={}){const id=card[method]?.();if(typeof id==='string'&&id.includes('.'))put(id,value,attributes)}
function strike(distance,i){const angle=i*2.399963;const lat=center.latitude+distance*Math.cos(angle)*.68,lon=center.longitude+distance*Math.sin(angle)*1.1;put('geo_location.lightning_strike_demo_'+(++sequence),Math.round(distance*100),{latitude:lat,longitude:lon,source:'blitzortung',friendly_name:'Simulierter Blitz'})}
function applyScenario(){const s=scenarios[document.getElementById('scenario').value];for(const k of Object.keys(states))if(k.startsWith('geo_location.lightning_strike_demo_'))delete states[k];card._strikes?.clear?.();for(let i=0;i<s.n;i++)strike(s.d*(.35+.65*(i+1)/s.n),i);helper('_counterEntity',s.n);publish()}
try{
 localStorage.setItem('gewitterradar-about-onboarding-version','1');localStorage.setItem('gewitterradar-pro-welcome-dismissed','1');localStorage.setItem('gewitterradar-first-steps-dismissed','1');
 await import('./frontend/gewitterradar.js');await customElements.whenDefined('gewitterradar-card');
 card=document.createElement('gewitterradar-card');card.setConfig({initial_zoom:7});window.card=card;
 put('switch.gewitterradar_language_initialized','on');put('input_select.lightning_detection_language','Deutsch',{options:['Deutsch','English']});
 const slot=encodeURIComponent(JSON.stringify([hass.user.id,location.pathname.replace(/\/+$/,''),'']));
 localStorage.setItem('gewitterradar:vault:v1:binding:'+slot,profile.id);
 // Vault releases defer actual setConfig until connected and profile hydration.
 mount.append(card);publish();
 const deadline=Date.now()+15000;
 while(!card._config){if(Date.now()>deadline)throw Error('Demo profile initialization timed out: '+card._settingsVault?.status);await new Promise(r=>setTimeout(r,50))}
 helper('_observationEntity',200,{min:10,max:1000,step:1});helper('_stormEntity',100,{min:5,max:200,step:1});helper('_dangerEntity',20,{min:1,max:100,step:1});helper('_animationEntity','off');helper('_mapGroupingEntity','on');helper('_stormSimulationEntity','off');
 applyScenario();window.demo={release,card,states,applyScenario};window.ready=true;status.textContent='Original-Frontend geladen · Karte und Funktionen werden initialisiert';
 document.getElementById('scenario').addEventListener('change',applyScenario);
 document.getElementById('advance').addEventListener('click',()=>{strike(scenarios[document.getElementById('scenario').value].d,sequence);helper('_counterEntity',Object.keys(states).filter(k=>k.startsWith('geo_location.lightning_strike_demo_')).length);publish()});
 document.getElementById('reset').addEventListener('click',()=>{location.reload()});
}catch(error){status.textContent='Demo konnte nicht gestartet werden: '+error.message;window.demoError=String(error);throw error}
