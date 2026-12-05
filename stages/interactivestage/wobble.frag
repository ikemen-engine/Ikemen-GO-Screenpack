// When converting to SPV, specify version 450
//#version 450 core
// Vulkan build command (needs sprite_lib.frag.glsl from Ikemen GO's src/shaders):
//   glslc -fshader-stage=frag -std=450core -I <Ikemen GO src/shaders folder> wobble.frag -o wobble.frag.spv

// Custom shaders must declare the engine uniforms in the same layout as the engine, or Vulkan reads them from the wrong place
// Including the sprite library keeps them in sync, even though this shader draws the grabbed screen instead of the sprite
#include "sprite_lib.frag.glsl"

// Naming bgl_RenderedTexture tells the engine to copy the screen for this shader (GrabPass)
#if __VERSION__ >= 450
	// VULKAN PATH
	layout(binding = 4) uniform sampler2D bgl_RenderedTexture; // GrabPass
#else
	// OPENGL / GLES PATH
	uniform sampler2D bgl_RenderedTexture; // GrabPass
#endif
// ----------------------


vec2 wobble(vec2 uv, float amplitude, float frequence, float speed)
{
    float offset = amplitude * sin(uv.y * frequence + iTime * speed);
    return vec2(uv.x + offset, uv.y);	
}

void main() {
    // Obtain the UV coordinates of the entire screen (0.0 ~ 1.0)
    vec2 screen_uv = gl_FragCoord.xy / iResolution;

    //screen_uv.y = 1.0 - screen_uv.y;

    // Obtain the parameters passed from CNS (use default values ​​if not set)
    float amplitude = (param[0] != 0.0) ? param[0] : 0.0130;
    float frequence = (param[1] != 0.0) ? param[1] : 25.00;
    float speed     = (param[2] != 0.0) ? param[2] : 16.0;
	

    // Distort the background UV coordinates to create a wavy effect
    vec2 distorted_uv = wobble(screen_uv, amplitude/aspectRatio, frequence, speed);

    // Sample the GrabPassed background image (bgl_RenderedTexture) using the distorted UVs
    vec4 bgColor = texture(bgl_RenderedTexture, distorted_uv);
    bgColor.a = 1.0; 
    
    // Output to the screen
    FragColor = bgColor;

}