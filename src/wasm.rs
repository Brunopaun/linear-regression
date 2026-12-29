use crate::data::{
    Dataset,
    loader::{PowerPlantFeature, load_from_reader},
};
use crate::metrics::correlation_matrix;
use crate::model::LinearRegression;
use ndarray::Array2;
use serde::Serialize;
use wasm_bindgen::prelude::*;

#[derive(Serialize)]
struct Point {
    x: f64,
    y: f64,
}

#[wasm_bindgen]
pub struct WebTrainer {
    dataset: Dataset,
    model: LinearRegression,
}

#[wasm_bindgen]
impl WebTrainer {
    #[wasm_bindgen(constructor)]
    pub fn new(csv_text: &str, learning_rate: f64) -> Result<WebTrainer, JsValue> {
        let dataset = load_from_reader(csv_text.as_bytes(), &[PowerPlantFeature::AmbientTemp])
            .map_err(|e| JsValue::from_str(&e.to_string()))?;

        let model = LinearRegression::new(dataset.num_features(), learning_rate)
            .map_err(|e| JsValue::from_str(&e))?;

        Ok(Self { dataset, model })
    }

    pub fn step(&mut self) -> Result<JsValue, JsValue> {
        let snapshot = self
            .model
            .step(&self.dataset)
            .map_err(|e| JsValue::from_str(&e))?;

        serde_wasm_bindgen::to_value(&snapshot).map_err(|e| JsValue::from_str(&e.to_string()))
    }

    pub fn reset(&mut self) {
        self.model.reset();
    }

    pub fn set_learning_rate(&mut self, learning_rate: f64) -> Result<(), JsValue> {
        self.model
            .set_learning_rate(learning_rate)
            .map_err(|e| JsValue::from_str(&e))
    }

    pub fn scatter_points(&self, max_points: usize) -> Result<JsValue, JsValue> {
        let sampled = self.dataset.sample(max_points);
        let features = sampled.features();
        let targets = sampled.targets();

        let points: Vec<Point> = (0..sampled.len())
            .map(|i| Point {
                x: features[[i, 0]],
                y: targets[i],
            })
            .collect();

        serde_wasm_bindgen::to_value(&points).map_err(|e| JsValue::from_str(&e.to_string()))
    }

    pub fn predict_one(&self, temperature: f64) -> Result<f64, JsValue> {
        let input = Array2::from_shape_vec((1, 1), vec![temperature])
            .map_err(|e| JsValue::from_str(&e.to_string()))?;

        let preds = self
            .model
            .predict(input.view())
            .map_err(|e| JsValue::from_str(&e))?;

        Ok(preds[0])
    }

    pub fn correlation(&self) -> Result<f64, JsValue> {
        let cm =
            correlation_matrix(&self.dataset).map_err(|e| JsValue::from_str(&e.to_string()))?;
        Ok(cm[[0, 1]])
    }

    pub fn dataset_len(&self) -> usize {
        self.dataset.len()
    }
}
