import {assetPlugin} from './tools/assetPlugin.mjs'
import {packPlugin} from './tools/packPlugin.mjs'
import {streamPlugin} from './tools/streamPlugin.mjs'
import {voicePlugin} from './tools/voicePlugin.mjs'
const packed={files:{},hashes:{}}
export default {
 plugins:[packPlugin(packed),assetPlugin(packed.hashes),streamPlugin(),voicePlugin()],
 // In the image the art is a layer of its own and is not copied again.
 build:{copyPublicDir:!process.env.ART_APART}
}
