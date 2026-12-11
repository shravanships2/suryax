/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The three.js r170 add-ons the trials need (ambient occlusion), bundled against the app's own three.js (window.THREE). */
import { EffectComposer } from './node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './node_modules/three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from './node_modules/three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from './node_modules/three/examples/jsm/postprocessing/OutputPass.js';
window.LAB = { EffectComposer, RenderPass, GTAOPass, OutputPass };
