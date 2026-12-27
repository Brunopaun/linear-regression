pub mod loader;

use ndarray::{Array1, Array2, ArrayView1, ArrayView2};

#[derive(Debug, Clone)]
pub struct Dataset {
    features: Array2<f64>,
    targets: Array1<f64>,
}

impl Dataset {
    pub fn new(features: Array2<f64>, targets: Array1<f64>) -> Result<Self, String> {
        if features.nrows() == 0 || features.ncols() == 0 {
            return Err("dataset cannot be empty".into());
        }

        if features.nrows() != targets.len() {
            return Err("features and targets must have the same length".into());
        }

        Ok(Self { features, targets })
    }

    pub fn features(&self) -> ArrayView2<'_, f64> {
      self.features.view()
    }

    pub fn targets(&self) -> ArrayView1<'_, f64> {
      self.targets.view()
    }

    pub fn len(&self) -> usize {
        self.targets.len()
    }

    pub fn is_empty(&self) -> bool {
        self.targets.is_empty()
    }

    pub fn num_features(&self) -> usize {
        self.features.ncols()
    }

    pub fn sample(&self, max_points: usize) -> Self {
        let total = self.len();
        if max_points == 0 || max_points >= total {
            return self.clone();
        }

        let num_cols = self.num_features();
        let mut flat_features = Vec::with_capacity(max_points * num_cols);
        let mut targets = Vec::with_capacity(max_points);

        for i in 0..max_points {
            let idx = (i * total) / max_points;
            flat_features.extend(self.features.row(idx).iter().copied());
            targets.push(self.targets[idx]);
        }

        let features = Array2::from_shape_vec((max_points, num_cols), flat_features)
            .expect("sampled feature shape matches element count");
        Self {
            features,
            targets: Array1::from_vec(targets),
        }
    }
}
