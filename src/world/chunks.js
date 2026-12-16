export const WORLD = Object.freeze({width:34800,length:42500,chunkSize:256});
export function createWorld(THREE, scene, radius=2) {
 const chunks=new Map(), size=WORLD.chunkSize;
 const material=new THREE.MeshLambertMaterial({color:0x75a67c});
 const bounds={minX:-WORLD.width/2,maxX:WORLD.width/2,minZ:-WORLD.length/2,maxZ:WORLD.length/2};
 function update(x,z) {
  const cx=Math.floor(x/size),cz=Math.floor(z/size),wanted=new Set();
  for(let i=cx-radius;i<=cx+radius;i++)for(let j=cz-radius;j<=cz+radius;j++){
   const left=Math.max(i*size,bounds.minX),right=Math.min((i+1)*size,bounds.maxX);
   const top=Math.max(j*size,bounds.minZ),bottom=Math.min((j+1)*size,bounds.maxZ);
   if(right<=left||bottom<=top)continue;
   const key=i+','+j;wanted.add(key);
   if(chunks.has(key))continue;
   const mesh=new THREE.Mesh(new THREE.PlaneGeometry(right-left,bottom-top),material);
   mesh.rotation.x=-Math.PI/2;mesh.position.set((left+right)/2,-0.02,(top+bottom)/2);
   mesh.receiveShadow=true;scene.add(mesh);chunks.set(key,mesh);
  }
  for(const [key,mesh] of chunks)if(!wanted.has(key)){scene.remove(mesh);mesh.geometry.dispose();chunks.delete(key);}
 }
 return {update,bounds,get loaded(){return chunks.size;},setRadius(value){if(Number.isFinite(value))radius=Math.max(1,Math.min(5,Math.floor(value)));},dispose(){for(const mesh of chunks.values()){scene.remove(mesh);mesh.geometry.dispose();}chunks.clear();material.dispose();}};
}
