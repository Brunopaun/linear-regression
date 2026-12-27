use crate::{data::Dataset, metrics::mse};
use ndarray::{Array1, ArrayView1, ArrayView2};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LinearRegression {
    weights: Array1<f64>,
    bias: f64,
    learning_rate: f64,
    iteration: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StepSnapshot {
    pub loss: f64,
    pub rmse: f64,
    pub bias: f64,
    pub weights: Vec<f64>,
    pub iteration: usize,
}

impl LinearRegression {
    pub fn new(num_features: usize, learning_rate: f64) -> Result<Self, String> {
        if num_features == 0 || learning_rate <= 0.0 || !learning_rate.is_finite() {
            return Err("Can't set up a linear regression".into());
        }

        Ok(Self {
            weights: Array1::zeros(num_features),
            bias: 0.0,
            learning_rate,
            iteration: 0,
        })
    }

    pub fn predict(&self, features: ArrayView2<f64>) -> Result<Array1<f64>, String> {
        if features.ncols() != self.weights.len() {
            return Err("Could not predict".into());
        }

        let result = self.bias + features.dot(&self.weights);

        Ok(result)
    }

    pub fn step(&mut self, dataset: &Dataset) -> Result<StepSnapshot, String> {
        let predictions = self.predict(dataset.features())?;

        let loss = mse(predictions.view(), dataset.targets());

        if !loss.is_finite() {
          return Err("High learning rate!".into());
        }

        let diff_errors = &predictions - &dataset.targets();
        let n = dataset.len() as f64;
        let grad_bias = (2.0 / n) * diff_errors.sum();
        let grad_weight = (2.0 / n) * dataset.features().t().dot(&diff_errors);

        let new_bias = self.bias - (self.learning_rate * grad_bias);
        let new_weights = &self.weights - (self.learning_rate * grad_weight);

        if !new_bias.is_finite() || new_weights.iter().any(|w| !w.is_finite()) {
            return Err("High learning rate!".into());
        }

        self.bias = new_bias;
        self.weights = new_weights;
        self.iteration += 1;

        Ok(StepSnapshot {
            loss,
            rmse: loss.sqrt(),
            bias: self.bias,
            weights: self.weights.to_vec(),
            iteration: self.iteration,
        })
    }

    pub fn fit(&mut self, dataset: &Dataset, epochs: usize) -> Result<Vec<StepSnapshot>, String> {
        let mut history = Vec::with_capacity(epochs);

        for _ in 0..epochs {
            let snapshot = self.step(dataset)?;
            history.push(snapshot);
        }

        Ok(history)
    }

    pub fn reset(&mut self) {
        self.weights.fill(0.0);
        self.bias = 0.0;
        self.iteration = 0;
    }

    pub fn set_learning_rate(&mut self, learning_rate: f64) -> Result<(), String> {
        if learning_rate <= 0.0 || !learning_rate.is_finite() {
            return Err("learning rate must be a positive finite number".into());
        }
        self.learning_rate = learning_rate;
        Ok(())
    }

    pub fn weights(&self) -> ArrayView1<'_, f64> {
        self.weights.view()
    }

    pub fn bias(&self) -> f64 {
        self.bias
    }

    pub fn learning_rate(&self) -> f64 {
        self.learning_rate
    }

    pub fn iteration(&self) -> usize {
        self.iteration
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use ndarray::array;

    #[test]
    fn fits_exact_linear_relationship() {
        // y = 3x + 2
        let features = array![[1.0], [2.0], [3.0], [4.0], [5.0]];
        let targets = array![5.0, 8.0, 11.0, 14.0, 17.0];
        let dataset = Dataset::new(features, targets).unwrap();

        let mut model = LinearRegression::new(1, 0.05).unwrap();
        let history = model.fit(&dataset, 1000).unwrap();
        let last = history.last().unwrap();

        assert!(last.loss < 1e-6);
        assert!((last.weights[0] - 3.0).abs() < 1e-3);
        assert!((last.bias - 2.0).abs() < 1e-3);
        assert_eq!(last.iteration, 1000);
    }

    #[test]
    fn reset_and_set_learning_rate_work() {
        let features = array![[1.0], [2.0]];
        let targets = array![3.0, 5.0];
        let dataset = Dataset::new(features, targets).unwrap();

        let mut model = LinearRegression::new(1, 0.01).unwrap();
        model.step(&dataset).unwrap();
        assert_eq!(model.iteration(), 1);

        model.reset();
        assert_eq!(model.iteration(), 0);
        assert_eq!(model.bias(), 0.0);
        assert_eq!(model.weights()[0], 0.0);

        assert!(model.set_learning_rate(0.0).is_err());
        assert!(model.set_learning_rate(-0.1).is_err());
        assert!(model.set_learning_rate(f64::NAN).is_err());
        model.set_learning_rate(0.05).unwrap();
        assert_eq!(model.learning_rate(), 0.05);
    }
}
