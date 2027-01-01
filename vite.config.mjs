import {graphicsPlugin} from './tools/graphicsPlugin.mjs'
import {assetPlugin} from './tools/assetPlugin.mjs'
import {packPlugin} from './tools/packPlugin.mjs'
import {streamPlugin} from './tools/streamPlugin.mjs'
import {voicePlugin} from './tools/voicePlugin.mjs'
import {solidPlugin} from './tools/solidPlugin.mjs'
const packed={files:{},hashes:{}}
export default {
 worker:{format:"es"},
 // Resolve the old models and three's addons through the same entry as the stage.
 resolve:{alias:[{find:/^three$/,replacement:'three/webgpu'}]},
 plugins:[packPlugin(packed),assetPlugin(packed.hashes),streamPlugin(),voicePlugin(),graphicsPlugin(),solidPlugin()],
 // In the image the art is a layer of its own and is not copied again.
 build:{copyPublicDir:!process.env.ART_APART}
}
