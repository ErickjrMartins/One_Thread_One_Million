package com.onethreadonemillion.game;

import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;

/** A bounded stream for WebView byte-range requests. */
final class AudioSlice extends FilterInputStream {
    private int remaining;

    AudioSlice(InputStream input, int length) {
        super(input);
        remaining = length;
    }

    @Override public int available() throws IOException { return Math.min(remaining, in.available()); }
    @Override public boolean markSupported() { return false; }
    @Override public void reset() throws IOException { throw new IOException("Stream cannot reset"); }
    @Override public long skip(long n) throws IOException {
        long skipped = in.skip(Math.min(n, remaining));
        remaining -= (int) skipped;
        return skipped;
    }
    @Override public int read() throws IOException {
        if (remaining == 0) return -1;
        int value = in.read();
        if (value != -1) remaining--;
        return value;
    }
    @Override public int read(byte[] bytes, int offset, int length) throws IOException {
        if (length == 0) return 0;
        if (remaining == 0) return -1;
        int count = in.read(bytes, offset, Math.min(remaining, length));
        if (count > 0) remaining -= count;
        return count;
    }
}
