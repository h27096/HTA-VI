export const WORLD = Object.freeze({width:34800,length:42500,chunkSize:256});
export function shoreline(z){return 900+220*Math.sin(z/1600)+100*Math.sin(z/410);}
export function heightAt(x,z){
 const blend=Math.min(1,Math.max(0,(Math.hypot(x,z)-380)/650));
 const hills=(Math.sin(x/550)*Math.cos(z/720)*8+Math.sin(z/190)*2+10)*blend;
 return Math.min(hills,(shoreline(z)-x)*0.035);
}
export function createWorld(THREE, scene, radius=2) {
 const chunks=new Map(), size=WORLD.chunkSize;
 const material=new THREE.MeshLambertMaterial({color:0x75a67c});
 const waterMaterial=new THREE.MeshLambertMaterial({color:0x387fa4});
 const bounds={minX:-WORLD.width/2,maxX:WORLD.width/2,minZ:-WORLD.length/2,maxZ:WORLD.length/2};
 function update(x,z) {
  const cx=Math.floor(x/size),cz=Math.floor(z/size),wanted=new Set();
  for(let i=cx-radius;i<=cx+radius;i++)for(let j=cz-radius;j<=cz+radius;j++){
   const left=Math.max(i*size,bounds.minX),right=Math.min((i+1)*size,bounds.maxX);
   const top=Math.max(j*size,bounds.minZ),bottom=Math.min((j+1)*size,bounds.maxZ);
   if(right<=left||bottom<=top)continue;
   const key=i+','+j;wanted.add(key);
   if(chunks.has(key))continue;
   const geo=new THREE.PlaneGeometry(right-left,bottom-top,32,32);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;for(let k=0;k<p.count;k++)p.setY(k,heightAt(p.getX(k)+(left+right)/2,p.getZ(k)+(top+bottom)/2)-0.02);geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,material);
   mesh.position.set((left+right)/2,0,(top+bottom)/2);const water=new THREE.Mesh(new THREE.PlaneGeometry(right-left,bottom-top),waterMaterial);water.rotation.x=-Math.PI/2;water.position.y=0.01;if(right>Math.min(shoreline(top),shoreline(bottom))-350)mesh.add(water);else water.geometry.dispose();
   mesh.receiveShadow=true;scene.add(mesh);chunks.set(key,mesh);
  }
  for(const [key,mesh] of chunks)if(!wanted.has(key)){scene.remove(mesh);mesh.geometry.dispose();for(const child of mesh.children)child.geometry.dispose();chunks.delete(key);}
 }
 return {update,bounds,get loaded(){return chunks.size;},setRadius(value){if(Number.isFinite(value))radius=Math.max(1,Math.min(5,Math.floor(value)));},dispose(){for(const mesh of chunks.values()){scene.remove(mesh);mesh.geometry.dispose();for(const child of mesh.children)child.geometry.dispose();}chunks.clear();material.dispose();waterMaterial.dispose();}};
}
