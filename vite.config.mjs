import {assetPlugin} from './tools/assetPlugin.mjs'
import {streamPlugin} from './tools/streamPlugin.mjs'
import {voicePlugin} from './tools/voicePlugin.mjs'
// What people say in the settlements is a lot of text that seldom changes.
// In a file of its own the browser keeps it from one release to the next.
export default {
 plugins:[assetPlugin(),streamPlugin(),voicePlugin()],
 build:{rollupOptions:{output:{manualChunks(id){if(/shared\/settle\/(farWest|west|middle|east|farEast)\.js/.test(id))return 'places'}}}}
}
