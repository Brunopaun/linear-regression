use linear_regression::{
    data::{
        Dataset,
        loader::{PowerPlantFeature, load_from_reader},
    },
    metrics::correlation_matrix,
    model::LinearRegression,
};
use std::error::Error;

pub fn load_from_path(
    path: impl AsRef<std::path::Path>,
    selected: &[PowerPlantFeature],
) -> Result<Dataset, Box<dyn Error>> {
    let file = std::fs::File::open(path)?;
    load_from_reader(file, selected)
}

fn main() -> Result<(), Box<dyn Error>> {
    let full = load_from_path(
        "data/power_plant.csv",
        &[
            PowerPlantFeature::AmbientTemp,
            PowerPlantFeature::ExhaustVacuum,
            PowerPlantFeature::AmbientPressure,
            PowerPlantFeature::RelativeHumidity,
        ],
    )?;

    let cm = correlation_matrix(&full)?;
    println!("Correlation matrix (AT, V, AP, RH, PE):\n{cm:.4}\n");

    let dataset = load_from_path("data/power_plant.csv", &[PowerPlantFeature::AmbientTemp])?;
    let mut model = LinearRegression::new(dataset.num_features(), 0.002)?;
    let history = model.fit(&dataset, 10000)?;

    for item in history
        .iter()
        .filter(|s| s.iteration == 1 || s.iteration % 2000 == 0)
    {
        println!(
            "iter {:5} | mse: {:10.2} | rmse: {:6.2} MW | weight: {:+7.4} MW/°C | bias: {:6.2} MW",
            item.iteration, item.loss, item.rmse, item.weights[0], item.bias
        );
    }

    Ok(())
}
