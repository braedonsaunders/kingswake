import {assetPlugin} from './tools/assetPlugin.mjs'
import {packPlugin} from './tools/packPlugin.mjs'
import {streamPlugin} from './tools/streamPlugin.mjs'
import {voicePlugin} from './tools/voicePlugin.mjs'
// What people say in the settlements is a lot of text that seldom changes.
// In a file of its own the browser keeps it from one release to the next.
const packed={files:{},hashes:{}}
export default {
 plugins:[packPlugin(packed),assetPlugin(packed.hashes),streamPlugin(),voicePlugin()],
 // In the image the art is a layer of its own and is not copied again.
 build:{copyPublicDir:!process.env.ART_APART,rollupOptions:{output:{manualChunks(id){if(/shared\/settle\/(farWest|west|middle|east|farEast)\.js/.test(id))return 'places'}}}}
}
