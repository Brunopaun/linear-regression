use super::Dataset;
use ndarray::{Array1, Array2};
use serde::Deserialize;
use std::{error::Error, println};

#[derive(Debug, Clone, Copy)]

pub enum TaxiFeature {
    TripMiles,
    TripSeconds,
    TipRate,
}


#[derive(Debug, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
struct TaxiTrip {
    trip_miles: f64,
    trip_seconds: f64,
    tip_rate: f64,
    fare: f64,
}

impl TaxiTrip {
    fn get_feature(&self, feature: TaxiFeature) -> f64 {
        match feature {
            TaxiFeature::TipRate => self.tip_rate,
            TaxiFeature::TripSeconds => self.trip_seconds,
            TaxiFeature::TripMiles => self.trip_miles,
        }
    }
}

pub fn load_from_reader<R: std::io::Read>(
    reader: R,
    selected: &[TaxiFeature],
) -> Result<Dataset, Box<dyn Error>> {
    let mut rdr = csv::Reader::from_reader(reader);
    let mut flat_features = Vec::new();
    let mut targets = Vec::new();

    for result in rdr.deserialize() {
        let trip: TaxiTrip = result?;
        for &f in selected {
          flat_features.push(trip.get_feature(f));
        }
        targets.push(trip.fare);
    }

    let num_rows = targets.len();
    let features = Array2::from_shape_vec((num_rows, selected.len()), flat_features)?;
    let targets = Array1::from_vec(targets);
    println!("{targets}");
    Ok(Dataset::new(features,targets)?)

}
