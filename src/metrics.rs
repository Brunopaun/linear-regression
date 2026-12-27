use crate::data::Dataset;
use ndarray::{Array2, ArrayView1, Axis, concatenate};
use ndarray_stats::CorrelationExt;
use std::error::Error;


pub fn correlation_matrix(dataset: &Dataset) -> Result<Array2<f64>, Box<dyn Error>> {
    let targets_col = dataset.targets().insert_axis(Axis(1));
    let combined = concatenate(Axis(1), &[dataset.features(), targets_col])?;

    Ok(combined.t().pearson_correlation()?)
}

pub fn mse(predictions: ArrayView1<f64>, targets: ArrayView1<f64>) -> f64 {
  let diff = &predictions - &targets;
  diff.mapv(|e| e * e).mean().unwrap_or(0.0)
}