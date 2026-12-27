use linear_regression::{data::{
    Dataset,
    loader::{TaxiFeature, load_from_reader},
}, model::LinearRegression};

use std::{error::Error, println};

pub fn load_from_path(
    path: impl AsRef<std::path::Path>,
    selected: &[TaxiFeature],
) -> Result<Dataset, Box<dyn Error>> {
    let file = std::fs::File::open(path)?;
    load_from_reader(file, selected)
}
fn main() -> Result<(), Box<dyn Error>> {
    let dataset = load_from_path(
        "url",
        &[
            TaxiFeature::TripMiles,
        ],
    )?;

    let mut model = LinearRegression::new(dataset.num_features(), 0.001)?;

    let history = model.fit(&dataset, 2000)?;

    for item in history {
        println!("{item:?}")
    }

    Ok(())
}
