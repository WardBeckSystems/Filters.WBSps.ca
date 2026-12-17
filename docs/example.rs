// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
// Cargo: wbs-m462 = { git = "https://github.com/WardBeckSystems/MODULES.FILTERS.M462-Equalizer-Module", default-features = false }
use wbs_m462::dsp::{Settings, M462};

fn rms(x: &[f32]) -> f32 {
    (x.iter().map(|v| v * v).sum::<f32>() / x.len() as f32).sqrt()
}

fn main() {
    let mut eq = M462::new(48_000.0);
    eq.set(Settings { hf_bell: true, hf_hz: 8_000.0, hf_gain_db: 6.0, ..Settings::default() });
    let mut tone: Vec<f32> = (0..48_000).map(|i| 0.1 * (i as f32 * std::f32::consts::PI / 3.0).sin()).collect(); // 8 kHz
    let before = rms(&tone);
    eq.process(&mut [&mut tone]);
    println!("{:+.1} dB", 20.0 * (rms(&tone) / before).log10()); // +6.0 dB
}
