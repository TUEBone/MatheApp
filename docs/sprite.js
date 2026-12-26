// Directions clockwise from north. Position the container at the feet.
function pose(node, motion='Laufen', direction=4, frame=0) {
  node.style.backgroundImage = 'url(sprites/'+motion+'.png)'
  node.style.aspectRatio = motion==='Springen'?'312/408':'1'
  node.style.backgroundPosition = (frame*100/15)+'% '+(direction*100/7)+'%'
}
