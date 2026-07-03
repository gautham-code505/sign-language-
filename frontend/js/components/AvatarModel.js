import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// A procedural, rigged humanoid model built from primitives if a GLB isn't available.
// In a real app, this would be `useGLTF('/avatar.glb')`.
export default function AvatarModel({ timelineState }) {
    const group = useRef();
    
    // We will simulate a skeleton for the upper body (chest, neck, head, shoulders, upper arms, lower arms, hands)
    const rig = useMemo(() => {
        return {
            chest: new THREE.Object3D(),
            neck: new THREE.Object3D(),
            head: new THREE.Object3D(),
            lShoulder: new THREE.Object3D(),
            lArm: new THREE.Object3D(),
            lForearm: new THREE.Object3D(),
            lHand: new THREE.Object3D(),
            rShoulder: new THREE.Object3D(),
            rArm: new THREE.Object3D(),
            rForearm: new THREE.Object3D(),
            rHand: new THREE.Object3D(),
        };
    }, []);

    // Initial setup of hierarchy
    useEffect(() => {
        // Hierarchy setup
        rig.chest.position.set(0, 1.2, 0);
        
        rig.neck.position.set(0, 0.3, 0);
        rig.chest.add(rig.neck);
        
        rig.head.position.set(0, 0.2, 0);
        rig.neck.add(rig.head);
        
        rig.lShoulder.position.set(-0.25, 0.2, 0);
        rig.chest.add(rig.lShoulder);
        rig.lArm.position.set(0, -0.1, 0);
        rig.lShoulder.add(rig.lArm);
        rig.lForearm.position.set(0, -0.3, 0);
        rig.lArm.add(rig.lForearm);
        rig.lHand.position.set(0, -0.25, 0);
        rig.lForearm.add(rig.lHand);

        rig.rShoulder.position.set(0.25, 0.2, 0);
        rig.chest.add(rig.rShoulder);
        rig.rArm.position.set(0, -0.1, 0);
        rig.rShoulder.add(rig.rArm);
        rig.rForearm.position.set(0, -0.3, 0);
        rig.rArm.add(rig.rForearm);
        rig.rHand.position.set(0, -0.25, 0);
        rig.rForearm.add(rig.rHand);

        if (group.current) {
            group.current.add(rig.chest);
        }
        
        return () => {
            if (group.current) {
                group.current.remove(rig.chest);
            }
        };
    }, [rig]);

    // Animation Loop
    useFrame((state, delta) => {
        // 1. Idle animation (breathing)
        const t = state.clock.getElapsedTime();
        const breath = Math.sin(t * 1.5) * 0.02;
        rig.chest.position.y = 1.2 + breath;
        
        // Slight head tracking or swaying
        rig.neck.rotation.y = Math.sin(t * 0.5) * 0.1;
        rig.neck.rotation.x = Math.sin(t * 0.7) * 0.05;

        // 2. Apply timeline state if active
        if (timelineState && timelineState.isActive) {
            // SLERP towards target rotations based on current timeline frame
            const tl = timelineState;
            
            // Example mapping: left arm rotation
            if (tl.lArmRot) {
                rig.lArm.quaternion.slerp(tl.lArmRot, 0.1);
            }
            if (tl.lForearmRot) {
                rig.lForearm.quaternion.slerp(tl.lForearmRot, 0.1);
            }
            // Right arm
            if (tl.rArmRot) {
                rig.rArm.quaternion.slerp(tl.rArmRot, 0.1);
            }
            if (tl.rForearmRot) {
                rig.rForearm.quaternion.slerp(tl.rForearmRot, 0.1);
            }
        } else {
            // Return to neutral idle pose
            const neutralQ = new THREE.Quaternion().identity();
            // Let arms rest slightly outward
            const lArmRest = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.2));
            const rArmRest = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.2));
            
            rig.lArm.quaternion.slerp(lArmRest, 0.05);
            rig.lForearm.quaternion.slerp(neutralQ, 0.05);
            rig.rArm.quaternion.slerp(rArmRest, 0.05);
            rig.rForearm.quaternion.slerp(neutralQ, 0.05);
        }
    });

    return React.createElement('group', { ref: group },
        // Render geometry attached to our virtual rig
        // Chest
        React.createElement('mesh', { position: [0, 1.2, 0] },
            React.createElement('boxGeometry', { args: [0.4, 0.5, 0.2] }),
            React.createElement('meshStandardMaterial', { color: '#6366f1' })
        ),
        // Head
        React.createElement('group', { 
            position: [0, 1.7, 0],
            rotation: [
                rig.neck.rotation.x,
                rig.neck.rotation.y,
                rig.neck.rotation.z
            ] 
        },
            React.createElement('mesh', null,
                React.createElement('sphereGeometry', { args: [0.15, 32, 32] }),
                React.createElement('meshStandardMaterial', { color: '#fca5a5' })
            ),
            // Glasses / visor for "AI" look
            React.createElement('mesh', { position: [0, 0.05, 0.14] },
                React.createElement('boxGeometry', { args: [0.2, 0.05, 0.05] }),
                React.createElement('meshStandardMaterial', { color: '#1e1b4b' })
            )
        )
    );
}
