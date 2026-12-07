/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The Arka connection: the address of Arka's database and its public key. The build (tools/build.mjs)
   writes them here from the repository's secrets. Empty here, so on a computer the app opens without a
   login, as before version 6. A test may set window.SURYAX_ARKA before this file runs. */
window.SURYAX_ARKA = window.SURYAX_ARKA || { url: '', key: '' };
