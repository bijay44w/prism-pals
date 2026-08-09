const ToonShaderUniforms = {
    uLightDir: { value: new THREE.Vector3(Params.lightDirectionX, Params.lightDirectionY, Params.lightDirectionZ).normalize() },
    uShadowThreshold: { value: Params.shadowThreshold },
    uSpecularThreshold: { value: Params.specularThreshold }
};

function createToonMaterial(baseColorHex, shadowColorHex) {
    return new THREE.ShaderMaterial({
        uniforms: {
            ...ToonShaderUniforms,
            uBaseColor: { value: new THREE.Color(baseColorHex) },
            uShadowColor: { value: new THREE.Color(shadowColorHex) },
            uSpecularColor: { value: new THREE.Color(0xffffff) }
        },
        vertexShader: `
            varying vec3 vNormal;
            varying vec3 vViewPosition;
            void main() {
                vNormal = normalize(normalMatrix * normal);
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                vViewPosition = -mvPosition.xyz;
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: `
            uniform vec3 uLightDir;
            uniform vec3 uBaseColor;
            uniform vec3 uShadowColor;
            uniform vec3 uSpecularColor;
            uniform float uShadowThreshold;
            uniform float uSpecularThreshold;

            varying vec3 vNormal;
            varying vec3 vViewPosition;

            void main() {
                vec3 normal = normalize(vNormal);
                float NdotL = max(0.0, dot(normal, uLightDir));

                vec3 color = (NdotL > uShadowThreshold) ? uBaseColor : uShadowColor;

                vec3 viewDir = normalize(vViewPosition);
                vec3 halfDir = normalize(uLightDir + viewDir);
                float NdotH = max(0.0, dot(normal, halfDir));
                if (NdotH > uSpecularThreshold && NdotL > uShadowThreshold) {
                    color = mix(color, uSpecularColor, 0.75);
                }

                gl_FragColor = vec4(color, 1.0);
            }
        `
    });
}

function createToonGroup(geometry, baseColorHex, shadowColorHex, outlineScale = 1.08) {
    const group = new THREE.Group();

    const toonMat = createToonMaterial(baseColorHex, shadowColorHex);
    const mainMesh = new THREE.Mesh(geometry, toonMat);
    group.add(mainMesh);

    const outlineMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(Params.outlineColor),
        side: THREE.BackSide
    });
    const outlineMesh = new THREE.Mesh(geometry, outlineMat);
    outlineMesh.scale.setScalar(outlineScale);
    group.add(outlineMesh);

    return { group, mainMesh, outlineMesh, toonMat };
}
