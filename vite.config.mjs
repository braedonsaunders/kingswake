import {assetPlugin} from './tools/assetPlugin.mjs'
import {streamPlugin} from './tools/streamPlugin.mjs'
import {voicePlugin} from './tools/voicePlugin.mjs'
// What people say in the settlements is a lot of text that seldom changes.
// In a file of its own the browser keeps it from one release to the next.
export default {
 plugins:[assetPlugin(),streamPlugin(),voicePlugin()],
 // In the image the art is a layer of its own and is not copied again.
 build:{copyPublicDir:!process.env.ART_APART,rollupOptions:{output:{manualChunks(id){if(/shared\/settle\/(farWest|west|middle|east|farEast)\.js/.test(id))return 'places'}}}}
}
