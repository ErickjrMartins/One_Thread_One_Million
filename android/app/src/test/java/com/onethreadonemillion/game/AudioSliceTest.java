package com.onethreadonemillion.game;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import org.junit.Test;
import static org.junit.Assert.*;

public final class AudioSliceTest {
    @Test public void readsOnlyRequestedBytes() throws IOException {
        var source = new ByteArrayInputStream(new byte[]{0, 1, 2, 3, 4, 5});
        assertEquals(1, source.skip(1));
        var slice = new AudioSlice(source, 3);
        assertEquals(3, slice.available());
        assertEquals(1, slice.read());
        byte[] dst = new byte[8];
        assertEquals(2, slice.read(dst));
        assertEquals(2, dst[0]);
        assertEquals(3, dst[1]);
        assertEquals(-1, slice.read());
        assertEquals(-1, slice.read(dst));
        assertEquals(0, slice.read(dst, 0, 0));
        assertEquals(4, source.read());
    }

    @Test public void skipCannotOverrun() throws IOException {
        var slice = new AudioSlice(new ByteArrayInputStream(new byte[10]), 4);
        assertEquals(4, slice.skip(20));
        assertEquals(0, slice.available());
        assertEquals(-1, slice.read());
    }
}
