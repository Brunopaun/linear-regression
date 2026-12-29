use super::Dataset;
use ndarray::{Array1, Array2};
use serde::Deserialize;
use std::error::Error;

#[derive(Debug, Clone, Copy)]
pub enum PowerPlantFeature {
    AmbientTemp,
    ExhaustVacuum,
    AmbientPressure,
    RelativeHumidity,
}

#[derive(Debug, Deserialize)]
struct PowerPlantReading {
    #[serde(rename = "AT")]
    ambient_temp: f64,
    #[serde(rename = "V")]
    exhaust_vacuum: f64,
    #[serde(rename = "AP")]
    ambient_pressure: f64,
    #[serde(rename = "RH")]
    relative_humidity: f64,
    #[serde(rename = "PE")]
    energy_output: f64,
}

impl PowerPlantReading {
    fn get_feature(&self, feature: PowerPlantFeature) -> f64 {
        match feature {
            PowerPlantFeature::AmbientTemp => self.ambient_temp,
            PowerPlantFeature::ExhaustVacuum => self.exhaust_vacuum,
            PowerPlantFeature::AmbientPressure => self.ambient_pressure,
            PowerPlantFeature::RelativeHumidity => self.relative_humidity,
        }
    }
}

pub fn load_from_reader<R: std::io::Read>(
    reader: R,
    selected: &[PowerPlantFeature],
) -> Result<Dataset, Box<dyn Error>> {
    let mut rdr = csv::Reader::from_reader(reader);
    let mut flat_features = Vec::new();
    let mut targets = Vec::new();

    for result in rdr.deserialize() {
        let reading: PowerPlantReading = result?;
        for &f in selected {
            flat_features.push(reading.get_feature(f));
        }
        targets.push(reading.energy_output);
    }

    let num_rows = targets.len();
    let features = Array2::from_shape_vec((num_rows, selected.len()), flat_features)?;
    let targets = Array1::from_vec(targets);

    Ok(Dataset::new(features, targets)?)
}
