import {describe,it,expect} from 'vitest';
import * as T from 'three';
import {InteriorColour,defaultInteriorColour} from '../src/lib/interiorColour';

describe('interior upholstery colours',()=>{
  it('isolates shared materials, restores the original finish and supports colour chosen before loading',()=>{
    const root=new T.Group(),map=new T.Texture(),source=new T.MeshStandardMaterial({color:'#24282c',map});
    const seat=new T.Mesh(new T.BoxGeometry(),source);seat.name='Seat_Leather_front';
    const exterior=new T.Mesh(new T.BoxGeometry(),source);exterior.name='body';
    root.add(seat,exterior);
    const palette=new InteriorColour();palette.set('#eeeae2');palette.bind(root);
    expect(seat.material.color.getHexString()).toBe('eeeae2');
    expect(seat.material.map).toBeNull();
    expect(exterior.material).toBe(source);
    expect(source.color.getHexString()).toBe('24282c');
    palette.set(defaultInteriorColour);
    expect(seat.material.map).toBe(map);
    expect(seat.material.color.getHexString()).toBe('24282c');
    palette.set('invalid');expect(palette.value).toBe(defaultInteriorColour);
  });
});
